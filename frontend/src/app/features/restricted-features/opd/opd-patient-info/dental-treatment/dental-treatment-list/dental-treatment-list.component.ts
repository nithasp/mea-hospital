import { finalize, forkJoin, of } from "rxjs";

import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { DentalTreatmentStatusEnum, PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { formatChipset, getCurrentInstitution } from "@shared/functions/utility.functions";
import {
	DentalToothAndAreaForm,
	DentalToothAndAreaFormModel,
	DentalTreatmentForm,
	DentalTreatmentFormArray,
	DentalTreatmentFormModel
} from "@shared/models/forms/dental-treatment.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpServiceItem } from "@shared/models/interfaces/http/ICorpServiceItem";
import { IToothAndArea, IToothSurface } from "@shared/models/interfaces/http/IDentalTreatment";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { DentalTreatmentViewModel } from "@shared/models/view/dental-treatment.view";
import { StaffListViewModel } from "@shared/models/view/staff.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet, IChipStatus } from "@ui/chips/chips.interfaces";
import {
	IMultiLevelCheckbox,
	IMultiLevelCheckboxOutput
} from "@ui/controls/multilevel-checkbox/model/IMultiLevelCheckbox";
import { MultiLevelCheckboxForm } from "@ui/controls/multilevel-checkbox/model/multi-level-checkbox.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { ActivatedRoute } from "@angular/router";
import { translateName } from "@shared/functions";

@Component({
	selector: "app-dental-treatment-list",
	templateUrl: "./dental-treatment-list.component.html",
	styleUrls: ["./dental-treatment-list.component.scss"]
})
export class DentalTreatmentListComponent extends BaseComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() dentalTreatmentOrders: DentalTreatmentViewModel[] = [];
	@Output() addFormClicked: EventEmitter<void> = new EventEmitter();
	@Input() public isLoading: boolean = false;
  @Input() isFavoriteOrReOrder: boolean = false;

	isViewOnly: boolean;
	public isToothAreaLoading: boolean = false;
	public columns: ITableColumn<DentalTreatmentFormModel>[] = [];
	public dentalTreatmentForm: FormGroup<DentalTreatmentFormArray>;
	public patientOrderStatus = PatientOrderStatusEnum;
	public shortcutEnum = ShortcutEnum;
	public organizationID: string;
	public currentPatientVisit: VisitViewModel;
	public departmentID: string;
	public facilityResourceType: number;
	public stationType: number;
	public isEnumDataLoading: boolean;
	public billingStatusEnum: IChipStatus[] = [{ id: 1, value: BillingStatusEnum.UNPAID, status: "error" }];
	public billingUnpaidId: number;
	public dental_order_status: Array<AutoCompleteOption<any>> = [];
	public dentalBillingStatus:any;
	public visitType: Array<AutoCompleteOption<any>> = [];
	public visitTypeId: number;
	public toothAndArea: IMultiLevelCheckbox<IToothAndArea, IToothSurface>[] = [];
	public procedureItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1,
		is_dental: 1
	};
	public dentalTreatmentStatusEnum = DentalTreatmentStatusEnum;
	private formService;
	isMedicalParty: boolean = false;
	staffType: StaffTypeEnum;
	medicalPartyTypeId: number;
	public selectedValue: any;
	public selectedStatusItems: any;
	public hasDuplicate: boolean = false;
	public isAlertClosed: boolean = false;
	public showDuplicationInfo: boolean[] = [];
	public duplicateItems: string = "";
	public fetchingLoader: boolean[] = [];
	public dentalStatus: Map<string, string> = new Map(
		Object.entries({
			Plan: "accent",
			Order: "primary",
			Completed: "cyan"
		})
	);

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private formatPrice: PricePipe,
		private companyWrapperService: CompanyWrapperService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private staffWrapperService: StaffWrapperService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private activeRoute: ActivatedRoute
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res?.isBillPaid) this.isViewOnly = true;
			if (res) this.currentPatientVisit = res;
			this.initializeForm();
			this.getToothAndArea();
		});

		this.getCompanyDetails();
		this.getEnumData();
		this.staffType = StaffTypeEnum.NURSE;
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
		this.setOrganizationStaffType();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["dentalTreatmentOrders"]) {
			this.initializeForm();
			if (!changes["dentalTreatmentOrders"]?.currentValue?.length) {
				this.rowsData.clear();
			} else {
        if(!this.isFavoriteOrReOrder) this.rowsData.clear();

				changes["dentalTreatmentOrders"].currentValue.forEach((row: DentalTreatmentViewModel) => {
					const newFG = this.fb.group(new DentalTreatmentForm());
          row.hospital_uuid = getCurrentInstitution();
					newFG.patchValue(DentalTreatmentFormModel.mapFromViewModel(row));
					if (row.tooth_and_areas?.length) {
						row.tooth_and_areas.forEach(toothRow => {
							const toothFG = this.fb.group(new MultiLevelCheckboxForm());
							toothFG.patchValue(DentalToothAndAreaFormModel.mapFromViewModel(toothRow));
							newFG.controls.tooth_and_areas.controls.selected_items.controls.push(toothFG);
						});
					}
					this.rowsData.push(newFG);
				});
			}
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getFacilityStationTypeEnum();
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<DentalTreatmentForm>> {
		return this.dentalTreatmentForm.controls.dental_items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public procedureItemApi = (filters: ICommonFiltersV2 | any) => {
		const updatedFilters = {
			...this.procedureItemFilter
		};

		updatedFilters.page_no = filters.page_no;
		updatedFilters.selected_id = filters.selected_id ?? "";
		updatedFilters.search_text = filters.search_text ?? "";
		updatedFilters.is_dental = 1;

		return this.patientOrderWrapperService.getAuoCompleteProcedure(updatedFilters);
	};

	private setOrganizationStaffType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const type = this.isMedicalParty ? OrganizationStaffTypeEnum.MEDICAL : OrganizationStaffTypeEnum.NON_MEDICAL;
					this.medicalPartyTypeId = response.items?.find(item => item.label === type)?.idInt as number;
				}
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("dental_treatment", {}, "opd"),
				valueFieldPath: null,
				fieldId: "service_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty", {}, "opd"),
				valueFieldPath: null,
				fieldId: "quantity"
			},
			{
				columnLabel: this.translocoService.selectTranslate("tooth_area", {}, "opd"),
				valueFieldPath: null,
				fieldId: "tooth_and_area",
				width: "14rem",
				class: "align-baseline"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "status_id",
				width: "13rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("service_start_date", {}, "opd"),
				valueFieldPath: null,
				fieldId: "service_start_date",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "opd"),
				valueFieldPath: null,
				fieldId: "doctor",
				width: "15rem",
				maxWidth: "15rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nurse_assigned_to", {}, "opd"),
				valueFieldPath: null,
				fieldId: "nurse",
				width: "15rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("billing_status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "billing_status_id",
				width: "7rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("diagnosis", {}, "opd"),
				valueFieldPath: null,
				fieldId: "service_diagnosis"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					"pricing_with_currency",
					{ currency: CURRENCY_SYMBOL },
					"opd"
				),
				valueFieldPath: null,
				fieldId: "price",
				formatter: (rowData, colDef) => {
					return this.formatPrice.transform(rowData.controls.price.value);
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: null,
				fieldId: "note"
			}
		];

		if (!this.isViewOnly) {
			this.columns.push({
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete",
				pinned: "right",
				width: "1rem",
				minWidth: "1rem",
				maxWidth: "1rem",
				class: "!z-[101]"
			});
		}
	}

	public addRow() {
		const newFG = this.fb.group(new DentalTreatmentForm());
		newFG.controls.tooth_and_areas.controls.selected_items.setValue([]);

		newFG.patchValue({
			patient_id: Number(this.currentPatientVisit?.patientId),
			patient_uuid: this.currentPatientVisit?.patientIdUlid,
			patient_name: this.currentPatientVisit?.patientFullName,
			visit_id: this.currentPatientVisit?.visitId,
			visit_uuid: this.currentPatientVisit?.visitIdUlid,
			hospital_uuid: this.currentPatientVisit.institutionId,
			doctor_organization_id: this.currentPatientVisit.organizationIdUlid,
			department_uuid: this.currentPatientVisit?.deptIdUlid,
			visit_start_date: this.currentPatientVisit?.startDateTime.split(" ")[0],
			patient_type: this.visitTypeId,
			billing_status_id: this.billingUnpaidId,
			status_name: this.dentalTreatmentStatusEnum.PLAN
		});

		if (this.currentPatientVisit.doctor?.idUlid) {
			newFG.patchValue({
				doctor_uuid: this.currentPatientVisit.doctor.idUlid,
				doctor_name: translateName(this.currentPatientVisit.doctor, 'en') || this.currentPatientVisit.doctorName
			});
		}

		this.rowsData.push(newFG);
		this.addFormClicked.emit();
		this.getEnumData();
	}


	public deleteRow(index: number, orderItemId: number) {
		if (orderItemId) {
			this.fetchingLoader[index] = true;
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.id.value === orderItemId);
			this.opdWrapperService
				.deleteDentalTreatmentRecord(orderItemId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						const successMessage = this.translocoService.translate("Dental Treatment deleted successfully");
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.rowsData.removeAt(index);
						this.showDuplicationInfo.splice(index, 1);
						this.checkForDuplicates();
						this.fetchingLoader[index] = false;
						this.fetchingLoader.splice(index, 1);
					},
					error: err => {
						this.fetchingLoader[index] = false;
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.rowsData.removeAt(index);
			this.showDuplicationInfo.splice(index, 1);
			this.checkForDuplicates();
		}
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: (data: any) => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationID = data?.idUlid;
			}
		});
	}

	public surgeonListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.currentPatientVisit.deptIdUlid };

		if (!Array.isArray(pageConfig.q.selectedIdOnTop)) {
			pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
		}

		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationID, pageConfig);
	};

	getNurses = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			status: true,
			organizationIdUlid: this.organizationID,
			medicalPartyType: 282
		};
		delete pageConfig.q.selectedIdOnTop;
		return this.staffWrapperService.getAllStaffAutoComplete(this.organizationID, pageConfig);
	};

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public surgeonSelectedChanges(
		selectedValue: AutoCompleteOption<IDoctorInfo> | AutoCompleteOption<IDoctorInfo>[],
		index: number
	) {
		if (selectedValue && !Array.isArray(selectedValue)) {
			this.rowsData.at(index).patchValue({
				doctor_name: selectedValue.data.fullNameWithInitial
			});
		}
	}

	public nurseStationSelectedChanges(
		selectedValue: AutoCompleteOption<StaffListViewModel> | AutoCompleteOption<StaffListViewModel>[],
		index: number
	) {
		if (selectedValue && !Array.isArray(selectedValue)) {
			this.rowsData.at(index).patchValue({
				assigned_to_name: selectedValue.data.fullName
			});
		}
	}

	public getEnumData() {
		const treatmentStatusFilter: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.DENTAL_TREATMENT_STATUS };
		const billingStatusFilter: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.DENTAL_BILLING_STATUS };
		const visitTypeFilter: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.INCOME_TYPE };

		forkJoin([
			this.sharedWrapperService.getEnumType(treatmentStatusFilter),
			this.sharedWrapperService.getEnumType(billingStatusFilter),
			this.sharedWrapperService.getEnumType(visitTypeFilter)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([treatmentStatus, billingStatus, visitType]) => {
					this.dentalBillingStatus = billingStatus ?? [];
					this.billingUnpaidId = this.dentalBillingStatus.find((row: { value: BillingStatusEnum; }) => row.value === BillingStatusEnum.UNPAID)?.id!
					this.visitType = visitType ?? [];
					this.visitTypeId = this.visitType.find(row => row.value === VisitTypeEnum.OPD)?.id ?? 0;

					if (this.rowsData.length > 0) {
						this.rowsData.controls.forEach(row => {
							row.controls.billing_status_id.patchValue(this.billingUnpaidId);
							row.controls.patient_type.patchValue(this.visitTypeId);
						});
					}

					this.dental_order_status = treatmentStatus ?? [];
				}
			});
	}

	public onDentalValueSelect(
		selectedValue: AutoCompleteOption<ICorpServiceItem> | AutoCompleteOption<ICorpServiceItem>[],
		index: number
	) {
		if (selectedValue && !Array.isArray(selectedValue)) {
			this.rowsData.at(index).patchValue({
				service_name: selectedValue.data.item_name_english,
				service_name_local: selectedValue.data.item_name_local,
				service_diagnosis:
					selectedValue.data?.diagnosis_obj?.map(
						row => `${row.medical_code_parent_obj.code_name} : ${row.medical_code_child_obj.english_name}`
					) ?? [],
				price: selectedValue?.data?.pricing?.opd_price,
				service_item_price: selectedValue?.data?.pricing?.opd_price
			});

			this.checkForDuplicates();
		} else {
			this.rowsData.at(index).patchValue({
				service_name: null,
				service_name_local: null,
				service_diagnosis: [],
				quantity: 0,
				billing_status_id: this.billingUnpaidId
			});

			this.rowsData.at(index).controls.tooth_and_areas.controls.selected_items.clear();
		}
	}

	public pricingCalculation(index: number) {
		const qty = this.rowsData.at(index).controls.quantity.value ?? 0;
		const itemPrice = this.rowsData.at(index).controls.service_item_price.value ?? 0;

		this.rowsData.at(index).controls.price.setValue(qty * itemPrice);
	}

	public getToothAndArea() {
		this.isToothAreaLoading = true;
		this.sharedWrapperService
			.getToothAndArea({
				page_no: 1,
				page_size: 50,
				is_active: 1,
				sort_as: "asc",
				sort_on: "tooth.name"
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isToothAreaLoading = false))
			)
			.subscribe({
				next: res => {
					this.toothAndArea =
						res?.content?.map(row => ({
							id: row.id,
							value: row.name,
							data: row,
							children: row.area.map(area => ({
								id: area.id,
								value: area.surface_no,
								data: area
							}))
						})) ?? [];
				},
				error: err => {}
			});
	}

	public toothAreaChanged(selectedValue: IMultiLevelCheckboxOutput[], index: number) {
		this.rowsData.at(index).controls.tooth_and_areas.controls.selected_items.clear();

		const toothAreaLabel: string[] = [];

		selectedValue.forEach(row => {
			const newFG = this.fb.group(new DentalToothAndAreaForm());

			newFG.patchValue({
				parent_id: row.parent_id as number,
				child_ids: row.child_ids as number[]
			});

			toothAreaLabel.push(`${row.parent_label} : ${row.child_labels?.join(", ")}`);

			this.rowsData.at(index).controls.tooth_and_areas.controls.selected_items.controls.push(newFG);
		});

		this.rowsData.at(index).controls.tooth_area_label.setValue(toothAreaLabel);

		this.checkForDuplicates();
	}

	public isEditable(rowIndex: number) {
		const rowValue = this.rowsData.at(rowIndex).getRawValue();

		return rowValue.status_name !== this.dentalTreatmentStatusEnum.COMPLETED;
	}

	public getFormattedChip(toothArea: string[]): IChipSet[] {
		return formatChipset(toothArea ?? []);
	}

	public initializeForm() {
		if (!this.dentalTreatmentForm) {
			this.dentalTreatmentForm = this.fb.group<DentalTreatmentFormArray>(new DentalTreatmentFormArray());
		}
	}

	public setFormInitialValue() {
		this.formService.setInitialFormValue(this.formValues);
	}

	public hasChanges() {
		return this.formService.justCompareValues(this.formValues) || this.rowsData.pristine;
	}

	public checkForDuplicates() {
		const duplicates: any[] = [];

		this.formValues.forEach((item, index) => {
			const currentServiceId = item.service_id;

			item.tooth_and_areas.selected_items.forEach(selectedItem => {
				const currentParentId = selectedItem.parent_id;
				const currentChildIds = selectedItem.child_ids ?? [];

				for (let i = index + 1; i < this.formValues.length; i++) {
					const comparedItem = this.formValues[i];

					if (
						comparedItem.service_id === currentServiceId &&
						comparedItem.tooth_and_areas.selected_items.some(
							comparedSelectedItem => comparedSelectedItem.parent_id === currentParentId
						)
					) {
						for (let childId of currentChildIds) {
							if (
								comparedItem.tooth_and_areas.selected_items.some(comparedSelectedItem =>
									comparedSelectedItem?.child_ids?.includes(childId)
								)
							) {
								this.showDuplicationInfo[i] = true;

								duplicates.push(comparedItem);
								break;
							} else {
								this.showDuplicationInfo[i] = false;
							}
						}
					}
				}
			});
		});

		if (duplicates.length) {
			this.hasDuplicate = true;
			const duplicateServices = duplicates.map(row => row.service_name);
			this.duplicateItems = [...new Set(duplicateServices)].join(", ");
		} else {
			this.hasDuplicate = false;
			this.showDuplicationInfo = [];
		}
	}
}
