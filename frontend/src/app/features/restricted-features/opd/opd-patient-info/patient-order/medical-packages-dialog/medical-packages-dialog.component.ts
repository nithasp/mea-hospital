import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	QueryList,
	signal,
	TemplateRef,
	ViewChild,
	ViewChildren,
	WritableSignal
} from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { compact, flatten } from "lodash";
import { filter, finalize, forkJoin, map, merge, Observable } from "rxjs";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { MedicalPackagesDialogHelper } from "./medical-packages-dialog.helper";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import {
	WorkListOrderLabViewModel,
	WorkListOrderMedicationViewModel,
	WorkListOrderProcedureServiceViewModel,
	WorkListOrderRadiologyViewModel,
	WorkListOrderSupplyViewModel
} from "@shared/models/view/order-list.view";
import { PatientOrderMedicationOrderForm } from "@shared/models/forms/patient-order-medication.form";
import { PatientOrderRadiologyOrderForm } from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import { PatientOrderProcedureOrderForm } from "@shared/models/forms/patient-order-procedure.form";
import { PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { MedicalPackageViewModel } from "@shared/models/view/medical-package.view";
import { PatientMedicalPackageViewModel } from "@shared/models/view/patient-medical-package.view";
import { PatientOrderSelectMedicalPackagePayload } from "@shared/models/payload/patient-order-select-medical-package.payload";
import { IActiveMedicalPackageFilter } from "@shared/models/interfaces/filters/IActiveMedicalPackageFilter";
import { PatientActiveMedicalPackageViewModel } from "@shared/models/view/patient-active-medical-package.view";
import { PatientOrderActiveMedicalPackageForm } from "@shared/models/forms/patient-order-active-medical-package.form";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { ActiveMedicalPackageComponent } from "./active-medical-package/active-medical-package.component";
import { CompletePackageDialogComponent } from "./complete-package-dialog/complete-package-dialog.component";
import { CompletePackageDialogInput } from "./complete-package-dialog/complete-package-dialog-input";

@Component({
	selector: "app-medical-packages-dialog",
	templateUrl: "./medical-packages-dialog.component.html",
	styleUrls: ["./medical-packages-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, MedicalPackagesDialogHelper],
	changeDetection: ChangeDetectionStrategy.Default
})
export class MedicalPackagesDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("inputOrderQtyTemplate") private _inputOrderQtyTemplate: TemplateRef<any>;
	@ViewChildren(ActiveMedicalPackageComponent)
	private _activeMedicalPackageComponents: QueryList<ActiveMedicalPackageComponent>;

	protected medicalPackageFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "package_name"
	};
	protected medicalPackageListApi = (filters: ICommonFiltersV2 | any) => {
		return this._corpMedicalPackageItemWrapperService.getMedicalPackageListAutoComplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		map(res => res as TranslationLanguageEnum)
	);
	protected mode: WritableSignal<"add" | "edit"> = signal("edit");
	protected medicalPackageForm: FormGroup<PatientOrderForm>;
	protected activeMedicalPackageForms: FormArray<FormGroup<PatientOrderActiveMedicalPackageForm>> = new FormArray<
		FormGroup<PatientOrderActiveMedicalPackageForm>
	>([]);
	protected severityList: WritableSignal<IChipSet[]> = signal([]);
	protected outletsList: WritableSignal<AutoCompleteOption<IPatientOrderOutlet>[]> = signal([]);
	protected masterTypes: WritableSignal<IPageableData<IMasterData> | null> = signal(null);
	protected staffTypes: WritableSignal<IMasterData | null> = signal(null);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected isMedicalPackageListLoading: WritableSignal<boolean> = signal(false);
	protected isSelectPackageLoading: WritableSignal<boolean> = signal(false);
	protected isActiveMedicalPackageListLoading: WritableSignal<boolean> = signal(true);
	protected isPlaceOrderLoading: WritableSignal<boolean> = signal(false);
	protected medicationOrderListcustomColumns: WritableSignal<ITableColumn<WorkListOrderMedicationViewModel>[]> = signal(
		[]
	);
	protected radiologyOrderListcustomColumns: WritableSignal<ITableColumn<WorkListOrderRadiologyViewModel>[]> = signal(
		[]
	);
	protected labOrderListcustomColumns: WritableSignal<ITableColumn<WorkListOrderLabViewModel>[]> = signal([]);
	protected procedureOrderListcustomColumns: WritableSignal<ITableColumn<WorkListOrderProcedureServiceViewModel>[]> =
		signal([]);
	protected supplyOrderListcustomColumns: WritableSignal<ITableColumn<WorkListOrderSupplyViewModel>[]> = signal([]);
	protected medicationOrderCustomColumns: WritableSignal<ITableColumn<FormGroup<PatientOrderMedicationOrderForm>>[]> =
		signal([]);
	protected radiologyOrderCustomColumns: WritableSignal<ITableColumn<FormGroup<PatientOrderRadiologyOrderForm>>[]> =
		signal([]);
	protected labOrderCustomColumns: WritableSignal<ITableColumn<FormGroup<PatientOrderLabOrderForm>>[]> = signal([]);
	protected procedureAndServiceOrderCustomColumns: WritableSignal<
		ITableColumn<FormGroup<PatientOrderProcedureOrderForm>>[]
	> = signal([]);
	protected supplyOrderCustomColumns: WritableSignal<ITableColumn<FormGroup<PatientOrderSupplyOrderForm>>[]> = signal(
		[]
	);
	protected medicalPackageData: WritableSignal<PatientMedicalPackageViewModel | null> = signal(null);
	protected activeMedicalPackages: WritableSignal<PatientActiveMedicalPackageViewModel[]> = signal([]);
	protected isSomeMedicalPackageSelected: WritableSignal<boolean> = signal(false);

	protected readonly StatusEnum = StatusEnum;
	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	private _currentPatientVisit: VisitViewModel;
	private _activeMedicalPackageFilter: IActiveMedicalPackageFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updated_at"
	};
	private _staffUuid: string;
	private _defaultSeverityId: number;

	constructor(
		private _utilityService: UtilityService,
		private _patientOrderWrapperService: PatientOrderWrapperService,
		private _cdr: ChangeDetectorRef,
		private _opdRequestStateService: OPDRequestStateService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _sharedWrapperService: SharedWrapperService,
		private _masterDataService: MasterDataService,
		private _staffWrapperService: StaffWrapperService,
		private _medicalPackagesDialogHelper: MedicalPackagesDialogHelper,
		private _matDialog: MatDialog,
		private _translocoService: TranslocoService,
		private _authService: AuthenticationService,
		private _corpMedicalPackageItemWrapperService: CorpMedicalPackageItemWrapperService,
		private _matDialogRef: MatDialogRef<MedicalPackagesDialogComponent, boolean>
	) {
		super();
	}

	ngOnInit() {
		this._checkCurrentNurseVisit();
		merge(this._opdRequestStateService._currentOPDVisit$, this._ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this._currentPatientVisit = res;
					this._getIntialData();
				}
			});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<any>> {
		const { radiology, lab, procedure, supply, medication, nutrition, custom } = this.medicalPackageForm.controls!;

		return new FormArray<FormGroup<any>>([radiology, lab, procedure, supply, medication, nutrition, custom]);
	}

	protected selectPackage(): void {
		this.isSelectPackageLoading.set(true);

		const payload: PatientOrderSelectMedicalPackagePayload = PatientOrderSelectMedicalPackagePayload.mapFromViewModel(
			this.medicalPackageData()?.medical_package!,
			this._currentPatientVisit.idUlid,
			this._currentPatientVisit.visitIdUlid
		);

		this._patientOrderWrapperService
			.selectMedicalPackage(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSelectPackageLoading.set(false);
				})
			)
			.subscribe({
				next: res => {
					this.medicalPackageData.set(null);
					this._getActiveMedicalPackages();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err)
			});
	}

	protected medicalPackageChanges(data: AutoCompleteOption<MedicalPackageViewModel> | null): void {
		this.medicalPackageData.set(null);

		if (data) {
			this._getMedicalPackage(data.id);
		}
	}

	protected removePackage(data: PatientActiveMedicalPackageViewModel) {
		this._matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this._translocoService.selectTranslate(
						"once_remove_this_package_will_be_disappear_from_this_patient",
						{},
						"opd"
					),
					title: this._translocoService.selectTranslate("remove_package", {}, "opd"),
					deleteActionCallback: () => this._patientOrderWrapperService.removeActiveMedicalPackage(data.id),
					successMsg: this._translocoService.translate("package_deleted_successfully", {}, "opd")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this._getActiveMedicalPackages();
				}
			});
	}

	protected selectActiveMedicalPackageChanges(value: boolean, index: number): void {
		if (value) {
			for (const component of this._activeMedicalPackageComponents.get(index)!.patientOrderComponents) {
				component.selectAll();
			}
		} else {
			for (const component of this._activeMedicalPackageComponents.get(index)!.patientOrderComponents) {
				component.deselectAll();
			}
		}
	}

	protected placeOrder(): void {
		const obsList: Observable<any>[] = [];

		this.activeMedicalPackageForms.controls.forEach((element, index) => {
			if (element.value.selected) {
				const selectedItems: any[] = [];

				for (const component of this._activeMedicalPackageComponents.get(index)!.patientOrderComponents) {
					for (const form of component.selectedItems) {
						form.markAllAsTouched();
						if (form.invalid) {
							this._utilityService.scrollToError();
							return;
						}

						selectedItems.push(form.getRawValue());
					}
				}

				const payload = PatientOrderPayload.mapFromFormModel(
					{
						...(element.controls.patientOrders.at(0).getRawValue() as PatientOrderFormModel),
						radiology: {
							items: selectedItems.filter(item => item.ipd_order_type === "Radiology")
						},
						lab: {
							items: selectedItems.filter(item => item.ipd_order_type === "Lab")
						},
						procedure: {
							items: selectedItems.filter(item => item.ipd_order_type === "Service")
						},
						supply: {
							items: selectedItems.filter(item => item.ipd_order_type === "Supply")
						},
						medication: {
							items: selectedItems.filter(item => item.ipd_order_type === "Medication")
						}
					},
					this.activeMedicalPackageForms.value.at(index)!.metaData?.id!,
					this._defaultSeverityId
				);
				payload.nurse_uuid = this._staffUuid;

				obsList.push(this._patientOrderWrapperService.placePatientOrder(payload));
			}
		});

		this.isPlaceOrderLoading.set(true);

		forkJoin(obsList)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPlaceOrderLoading.set(false);
				})
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate(
						"the_medical_package_has_been_placed_successfully",
						{},
						"opd"
					);
					this._utilityService.showSnackBarCloseLabel(message);

					this._matDialogRef.close(true);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	protected activeMedicalPackageItemRowSelectionChanged(data: any[], index: number): void {
		let isSomeItemSelected: boolean = false;

		for (const component of this._activeMedicalPackageComponents.get(index)!.patientOrderComponents) {
			if (component.selectedItems.filter(element => element.value.meta_data.remaining_quantity).length) {
				isSomeItemSelected = true;
				break;
			}
		}

		this.activeMedicalPackageForms.controls.at(index)?.controls.selected.setValue(isSomeItemSelected);

		if (!isSomeItemSelected) {
			for (const activeMedicalPackageComponents of this._activeMedicalPackageComponents) {
				for (const component of activeMedicalPackageComponents.patientOrderComponents) {
					if (component.selectedItems.filter(element => element.value.meta_data.remaining_quantity).length) {
						isSomeItemSelected = true;
						break;
					}
				}
			}
		}

		this.isSomeMedicalPackageSelected.set(isSomeItemSelected);
	}

	protected completeMedicalPackage(form: FormGroup<PatientOrderActiveMedicalPackageForm>): void {
		this._matDialog
			.open<CompletePackageDialogComponent, CompletePackageDialogInput, void>(CompletePackageDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					packageId: form.value.metaData?.id!,
					packageItemId: form.value.metaData?.item_id!,
					packageName: form.value.metaData?.package_name!,
					packageNameLocal: form.value.metaData?.package_name_th!,
					price: form.value.metaData?.total_package_price ?? null
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil(), filter(Boolean))
			.subscribe({
				next: () => {
					this._matDialogRef.close(true);
				}
			});
	}

	private _getIntialData(): void {
		this.isLoading.set(true);

		forkJoin([
			this._sharedWrapperService.getSeverityChipSet({
				severity_module: "Radiology"
			}),
			this._patientOrderWrapperService.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			}),
			this._masterDataService.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE),
			this._staffWrapperService.getStaffType(true, StaffTypeEnum.NURSE)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: ([severityListRes, outletsListRes, masterTypesRes, staffTypesRes]) => {
					this.severityList.set(severityListRes ?? []);
					this.outletsList.set((outletsListRes as any)?.content ?? []);
					this.masterTypes.set(masterTypesRes);
					this.staffTypes.set(staffTypesRes ?? null);
					this._defaultSeverityId = this.severityList().find(element => element.value === SeverityEnum.NORMAL)!
						.id as number;
					this._getActiveMedicalPackages();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err)
			});
	}

	private _getMedicalPackage(id: number): void {
		this.isMedicalPackageListLoading.set(true);
		this.medicalPackageData.set(null);

		this._patientOrderWrapperService
			.getMedicalPackage(id, this._currentPatientVisit.idUlid, this._currentPatientVisit.visitIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isMedicalPackageListLoading.set(false);
					// setTimeout(() => {
					// 	this._cdr.markForCheck();
					// });
				})
			)
			.subscribe({
				next: res => {
					this.medicalPackageData.set(res);

					const result = {
						...res,
						organization_uuid: this._currentPatientVisit.organizationIdUlid,
						radiology: this._flattenArray(res.medical_package.medical_package_items.map(element => element.radiology)),
						lab: this._flattenArray(res.medical_package.medical_package_items.map(element => element.lab)),
						procedure: this._flattenArray(res.medical_package.medical_package_items.map(element => element.service)),
						supply: this._flattenArray(res.medical_package.medical_package_items.map(element => element.supply)),
						medication: this._flattenArray(res.medical_package.medical_package_items.map(element => element.medication))
					};
					this.medicalPackageForm = PatientOrderFormModel.getMappedForm(
						result,
						null,
						PatientOrderTpeEnum.PATIENT_ORDER
					) as any;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err)
			});
	}

	private _getActiveMedicalPackages(): void {
		this.isActiveMedicalPackageListLoading.set(true);

		this._activeMedicalPackageFilter.patient_id = this._currentPatientVisit.patientIdUlid;
		this._patientOrderWrapperService
			.getActiveMedicalPackageList(this._activeMedicalPackageFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isActiveMedicalPackageListLoading.set(false);
				})
			)
			.subscribe({
				next: res => {
					this.activeMedicalPackages.set(res.content);
					this.activeMedicalPackageForms.clear();

					for (const activeMedicalPackage of res.content) {
						const result = {
							...res,
							order_no: null,
							patient_id: Number(this._currentPatientVisit.patientId),
							patient_uuid: this._currentPatientVisit.patientIdUlid,
							doctor_id: null,
							doctor_uuid: this._currentPatientVisit.doctor?.idUlid,
							visit_id: this._currentPatientVisit.visitId,
							visit_uuid: this._currentPatientVisit.visitIdUlid,
							department_id: null,
							department_uuid: this._currentPatientVisit.deptIdUlid,
							patient_type: "OPD",
							order_status: null,
							order_date: null,
							is_active: 1,
							hospital_uuid: this._currentPatientVisit.institutionId,
							organization_uuid: this._currentPatientVisit.organizationIdUlid,

							radiology: this._flattenArray(
								activeMedicalPackage.patient_medical_package_items
									.filter(element => element.radiology)
									.map(element => {
										return {
											...element,
											...element.radiology,
                      package_complete_status: activeMedicalPackage.package_complete_status,
											patient_medical_package_items: {
												id: element.radiology?.medical_package_item_id
											}
										};
									})
							),
							lab: this._flattenArray(
								activeMedicalPackage.patient_medical_package_items
									.filter(element => element.lab)
									.map(element => {
										return {
											...element,
											...element.lab,
											package_complete_status: activeMedicalPackage.package_complete_status,
											patient_medical_package_items: {
												id: element.lab?.medical_package_item_id
											}
										};
									})
							),
							procedure: this._flattenArray(
								activeMedicalPackage.patient_medical_package_items
									.filter(element => element.service)
									.map(element => {
										return {
											...element,
											...element.service,
											package_complete_status: activeMedicalPackage.package_complete_status,
											patient_medical_package_items: {
												id: element.service?.medical_package_item_id
											}
										};
									})
							),
							supply: this._flattenArray(
								activeMedicalPackage.patient_medical_package_items
									.filter(element => element.supply)
									.map(element => {
										return {
											...element,
											...element.supply,
											package_complete_status: activeMedicalPackage.package_complete_status,
											patient_medical_package_items: {
												id: element.supply?.medical_package_item_id
											}
										};
									})
							),
							medication: this._flattenArray(
								activeMedicalPackage.patient_medical_package_items
									.filter(element => element.medication)
									.map(element => {
										return {
											...element,
											...element.medication,
											package_complete_status: activeMedicalPackage.package_complete_status,
											patient_medical_package_items: {
												id: element.medication?.medical_package_item_id,
												order_quantity: element.remaining_quantity
											}
										};
									})
							)
						};
						const patinetOrderForm = PatientOrderFormModel.getMappedForm(
							result,
							null,
							PatientOrderTpeEnum.PATIENT_ORDER
						) as any;
						this.activeMedicalPackageForms.push(new FormGroup(new PatientOrderActiveMedicalPackageForm()));
						this.activeMedicalPackageForms.controls.at(-1)?.controls.patientOrders.push(patinetOrderForm);
						this.activeMedicalPackageForms.controls.at(-1)?.controls.metaData.setValue(activeMedicalPackage);
					}
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err);
				}
			});
	}

	private _flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	private _setTableConfig(): void {
		this.medicationOrderListcustomColumns.set(
			this._medicalPackagesDialogHelper.getMedicationOrderListTableColumnHeaders()
		);
		this.radiologyOrderListcustomColumns.set(
			this._medicalPackagesDialogHelper.getRadiologyOrderListTableColumnHeaders()
		);
		this.labOrderListcustomColumns.set(this._medicalPackagesDialogHelper.getLabOrderListTableColumnHeaders());
		this.procedureOrderListcustomColumns.set(
			this._medicalPackagesDialogHelper.getProcedureOrderListTableColumnHeaders()
		);
		this.supplyOrderListcustomColumns.set(this._medicalPackagesDialogHelper.getSupplyOrderListTableColumnHeaders());
		this.medicationOrderCustomColumns.set(
			this._medicalPackagesDialogHelper.getMedicationOrderTableColumnHeaders(this._inputOrderQtyTemplate)
		);
		this.radiologyOrderCustomColumns.set(
			this._medicalPackagesDialogHelper.getRadiologyOrderTableColumnHeaders(this._inputOrderQtyTemplate)
		);
		this.labOrderCustomColumns.set(
			this._medicalPackagesDialogHelper.getLabOrderTableColumnHeaders(this._inputOrderQtyTemplate)
		);
		this.procedureAndServiceOrderCustomColumns.set(
			this._medicalPackagesDialogHelper.getProcedureAndServiceOrderTableColumnHeaders(this._inputOrderQtyTemplate)
		);
		this.supplyOrderCustomColumns.set(
			this._medicalPackagesDialogHelper.getSupplyOrderTableColumnHeaders(this._inputOrderQtyTemplate)
		);
	}

	private _checkCurrentNurseVisit(): void {
		if (this._authService.currentUser.isDoctor === false && this._authService.currentUser.isSuperAdmin === false) {
			this._staffUuid = this._authService.currentUser.staffIdUlid;
		} else {
			this._staffUuid = "";
		}
	}
}
