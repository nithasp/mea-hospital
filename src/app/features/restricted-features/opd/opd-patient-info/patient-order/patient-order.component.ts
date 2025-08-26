import {
	debounceTime,
	filter,
	finalize,
	map,
	merge,
	Observable,
	skip,
	startWith,
	Subject,
	Subscription,
	switchMap,
	tap,
	timer
} from "rxjs";
import { compact, flatten } from "lodash";

import { ChangeDetectorRef, Component, OnInit, signal, ViewChild, WritableSignal } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_HEIGHT_LG, MODAL_WIDTH_MD } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { PrescriptionConditionForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { PatientOrderLabForm } from "@shared/models/forms/patient-order-lab.form";
import { PatientOrderMedicationForm } from "@shared/models/forms/patient-order-medication.form";
import { MedicationPrescriptionForm } from "@shared/models/forms/patient-order-medication-prescription.form";
import { PatientOrderNutritionFormGroup } from "@shared/models/forms/patient-order-nutrition.form";
import { PatientOrderProcedureForm } from "@shared/models/forms/patient-order-procedure.form";
import { PatientOrderRadiologyForm } from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyForm } from "@shared/models/forms/patient-order-supply.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderStateService } from "@shared/services/local-services/state/patient-order-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { MedicalPackagesDialogComponent } from "./medical-packages-dialog/medical-packages-dialog.component";
import { PatientOrderCreateComponent } from "./patient-order-create/patient-order-create.component";
import { PatientOrderFavoritesComponent } from "./patient-order-favorites/patient-order-favorites.component";
import { ReorderComponent } from "./reorder/reorder.component";

@Component({
	selector: "app-patient-order",
	templateUrl: "./patient-order.component.html",
	styleUrls: ["./patient-order.component.scss"]
})
export class PatientOrderComponent extends BaseComponent implements OnInit {
	@ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;
	@ViewChild("searchOrderCatalogTemp") searchOrderCatalogCodeDroDown: SelectComponent;

	public overallOrderSearchControl: FormControl<string | null>;
	public placedOrderSearchControl: FormControl<string | null>;
	public catalogChips: IChipSet[];
	public catalogSearchChips: IChipSet[];
	public selectedCatalogs: IChipSet[] = [];
	public patientOrderForm: FormGroup<PatientOrderForm>;
	public isLoading: boolean = false;
	public currentPatientVisit: VisitViewModel;
	public isOverflowedHorizontally: boolean = false;
	public isLeftScrollEnd: boolean = false;
	public isRightScrollEnd: boolean = false;
	public severityList: IChipSet[] = [];
	public isPlacedOrdersLoading: boolean = false;
	public totalIndividualSelfPayPrice: number[] = Array(6).fill(0);
	public totalSelfPayPrice: WritableSignal<number> = signal(0);

	public placedOrdersList: PatientOrderViewModel[] = [];
	public placedPatientOrderForm: FormGroup<PatientOrderForm>;
	public placedMedicalPackageForms: FormArray<FormGroup<PatientOrderForm>> = new FormArray<FormGroup<PatientOrderForm>>(
		[]
	);
	public customMedicalPackagePriceTotal: WritableSignal<number> = signal(0);
	private placedOrderSearchSubscription: Subscription;

	private placedOrdersFilter: ICommonFiltersV2 = {
		search_in: "lab,radiology,supply,service,medication,nutrition",
		search_text: ""
	};

	public createdAt: string;
	public createdBy: string;

	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public previousOrdersRadiology: any = {};
	public previousOrdersLab: any = {};
	public previousOrdersService: any = {};
	public previousOrdersSupply: any = {};
	public ordersMedication: any = {};
	public recentlySelectedList: any[] = [];
	public isDoctorDaignosis: boolean = false;
	public visitStatus = [
		OpdVisitStatusEnum.CHECKED_IN,
		OpdVisitStatusEnum.DOCTOR_CHECKED_IN,
		OpdVisitStatusEnum.FORWARD_TO_DOCTOR,
		OpdVisitStatusEnum.NURSE_CHECKED_IN
	];
	public ageDisplayFormatEnum = AgeDisplayFormatEnum;
	public patientInfoDateControl = new FormControl<string | null>(null);
	public isDateFilterApplied: boolean = false;
	public isCompactPatientInfo: boolean = false;
	private medicationOrderConfirmationList: string[] = [];
	public showCatalogSearch: boolean = true;
	public isDrugConsent: boolean = false;
	public blockOrderMedication: boolean;
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public resetCreateOrder: boolean = false;
	public reOrderList: any;
	private currentRoute: string;
	public isViewOnly: boolean = false;
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this.translocoService.langChanges$.pipe(
		map(res => res as TranslationLanguageEnum)
	);
	private updateClicked = new Subject<any>();
	readonly patientOrderTpeEnum = PatientOrderTpeEnum;
	currentStaffDetails: any;
	staff_uuid: string;

	public displayPreviousVisitMedicationAlert: boolean = false;
	protected mode: WritableSignal<"add" | "edit"> = signal("edit");
	protected activeMedicalPackages$ = timer(0).pipe(
		switchMap(() => this._refreshActiveMedicalPackageCount$),
		startWith(true),
		tap(() => {
			this.isActiveMedicalPackageCountLoading.set(true);
		}),
		switchMap(() =>
			this.patientOrderWrapperService.getActiveMedicalPackageList({
				page_no: 1,
				page_size: DEFAULT_PAGE_SIZE,
				patient_id: this.currentPatientVisit?.patientIdUlid
			})
		),
		map(res => {
			return { ...res, content: res.content.filter(element => !element.package_complete_status) };
		}),
		tap(() => {
			this.isActiveMedicalPackageCountLoading.set(false);
		})
		// map(res => res.total_elements)
	);
	protected isActiveMedicalPackageCountLoading: WritableSignal<boolean> = signal(true);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;
	protected readonly StatusEnum = StatusEnum;
	protected readonly PatientOrderStatusEnum = PatientOrderStatusEnum;

	private _refreshActiveMedicalPackageCount$: Subject<void> = new Subject();
	public currentModule: string;

	constructor(
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private _activatedRoute: ActivatedRoute,
		private _cdr: ChangeDetectorRef,
		private authService: AuthenticationService,
		private _patientOrderStateService: PatientOrderStateService
	) {
		super();

		this.updateClicked.pipe(debounceTime(500)).subscribe(event => {
			this.updatePatientOrder(event?.order_no, event);
		});

		this._patientOrderStateService.fetch$.pipe(this.pickUntil()).subscribe(() => {
			this.fetchPlacedOrders();
		});
	}

	ngOnInit(): void {
		this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"];
		this.placedOrderSearchControl = this.fb.control("");
		this.currentRoute = this.router.routerState.snapshot.url;
		this.currentStaffDetails = this.authService.currentUser;
		this.checkCurrentNurseVisit();
		// this.openMedicalPackagesDialog();

		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
					this.fetchPreviousVisitMedicationAlert();
				}
				if (res?.isBillPaid) this.isViewOnly = true;
			});

		this.overallOrderSearchControl = this.fb.control(null);

		this.currentModule = this._activatedRoute.snapshot.data["source_module"];

		switch (this.currentModule) {
			case "lab-report":
				this.catalogChips = [{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" }];
				break;

			case "radiology-report":
				this.catalogChips = [
					{
						id: "radiology",
						value: "Radiology",
						iconPrefix: "x-ray-symbol"
					}
				];
				break;

			default:
				this.catalogChips = [
					{
						id: "medical_package",
						value: "Medical Package",
						iconPrefix: "plan-details"
					},
					{ id: "medication", value: "Medication", iconPrefix: "capsule-pill" },
					{
						id: "radiology",
						value: "Radiology",
						iconPrefix: "x-ray-symbol"
					},
					{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" },
					{
						id: "nutrition",
						value: "Nutrition",
						iconPrefix: "hot_meal"
					},
					{ id: "blood", value: "Blood", iconPrefix: "blood" },
					{
						id: "procedure_service",
						value: "Procedure & Service",
						iconPrefix: "injection"
					},
					{ id: "supply", value: "Supply", iconPrefix: "supply" }
					// { id: "custom", value: "Custom", iconPrefix: "custom" }
				];
				break;
		}

		this.catalogSearchChips = this.catalogChips.map(row => ({
			id: row.id,
			value: row.value,
			isClicked: false
		}));

		this.placedOrderSearchControl.valueChanges.pipe(skip(1), this.formControlChangePickUntil()).subscribe(res => {
			this.placedOrdersFilter.search_text = res ?? "";

			this.fetchPlacedOrders();
		});
	}

	private initiatePage() {
		this.searchOrderFilter.patient_uuid = this.currentPatientVisit.patientIdUlid;

		this.initializeForm();
		this.getSeverityList();
		this.getOutlets();
		this.fetchPlacedOrders();
		this.getMasterTypes();
		this.getStaffTypes();

		this.getRecentOrderCatalog();

		if (this.visitStatus.includes(this.currentPatientVisit.visitStatusValue as OpdVisitStatusEnum)) {
			this.isDoctorDaignosis = true;
		}
	}

	get totalOrderCount(): number {
		const patientOrderFormValues = this.patientOrderForm.getRawValue();

		return (
			(patientOrderFormValues?.radiology?.items?.length ?? 0) +
			(patientOrderFormValues?.lab?.items?.length ?? 0) +
			(patientOrderFormValues?.procedure?.items?.length ?? 0) +
			(patientOrderFormValues?.supply?.items?.length ?? 0) +
			(patientOrderFormValues?.medication?.items?.length ?? 0) +
			(patientOrderFormValues?.nutrition?.items?.length ?? 0)
		);
	}

	get selectedSearchChips(): IChipSet[] {
		return this.catalogSearchChips.every(row => !row?.isClicked)
			? this.catalogSearchChips
			: this.catalogSearchChips.filter(row => row.isClicked);
	}

	get isAllSearchChipSelected(): boolean {
		return this.catalogSearchChips.some(row => !!row?.isClicked);
	}

	public resetPlacedOrderSearch() {
		this.placedOrderSearchControl.patchValue("");
	}

	private initializeForm() {
		this.patientOrderForm = this.fb.group(new PatientOrderForm());

		this.patientOrderForm.patchValue({
			patient_id: Number(this.currentPatientVisit?.patientId),
			patient_uuid: this.currentPatientVisit?.patientIdUlid,
			doctor_id: Number(this.currentPatientVisit.doctor?.id),
			doctor_uuid: this.currentPatientVisit?.doctor?.idUlid,
			visit_id: this.currentPatientVisit?.visitId,
			visit_uuid: this.currentPatientVisit?.visitIdUlid,
			hospital_uuid: this.currentPatientVisit.institutionId,
			organization_uuid: this.currentPatientVisit.organizationIdUlid, // department_id: this.currentPatientVisit.deptIdUlid,
			department_uuid: this.currentPatientVisit?.deptIdUlid,
			patient_type: VisitTypeEnum.OPD
		});
	}

	private getRecentOrderCatalog() {
		this.patientOrderWrapperService.getRecentSearchOrderCatalog(this.searchOrderFilter).subscribe({
			next: res => {
				this.recentlySelectedList = res;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	public requiredFormFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword,modality_id",
		is_active: 1
	};

	public searchOrderFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "lab,radiology,supply,service,medication",
		search_text: "",
		patient_uuid: ""
	};

	public groupByType(value: AutoCompleteOption<any>): string | null {
		const type = value?.data.id || null;
		if (type === "service") {
			return "Procedure & Service";
		}
		return type;
	}

	public SelectTypeGroupBy: string | ((value: any) => any) = this.groupByType;

	public requiredFormApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAuoCompleteRadiology(filters);
	};

	public searchOrderAPI = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAutoCompleteSearchOrder(filters);
	};

	public toggleSearchableCatalogs(catalog: IChipSet) {
		const selectedIndex = this.catalogSearchChips.findIndex(row => row.id === catalog.id);

		const isClicked = this.catalogSearchChips[selectedIndex].isClicked;

		this.catalogSearchChips[selectedIndex] = {
			...this.catalogSearchChips[selectedIndex],
			isClicked: !isClicked,
			status: !isClicked ? "primary" : "none",
			iconPrefix: !isClicked ? "check-light" : ""
		};
	}

	public getSearchValue(id: string | number) {
		return this.catalogSearchChips.find(row => {
			if (row.id == id) {
				return !this.isAllSearchChipSelected ? true : row.isClicked;
			} else {
				return false;
			}
		});
	}

	public placeOrder() {
		this.patientOrderForm.markAllAsTouched();
		if (this.patientOrderForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		this.isLoading = true;

		const payload = PatientOrderPayload.mapFromFormModel(this.patientOrderForm.getRawValue() as PatientOrderFormModel);
		payload.nurse_uuid = this.staff_uuid;
		this.patientOrderWrapperService
			.placePatientOrder(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					if (this.medicationOrderConfirmationList.length > 0) {
						this.showMedicationOrderConfirmation();

						this.medicationOrderConfirmationList = [];
					} else {
						const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
						this.utilityService.showSnackBarCloseLabel(successMessage.toString());
					}
					this.resetPlaceOrderForm();
					this.fetchPlacedOrders();
					if (this.searchOrderCatalogCodeDroDown) {
						this.searchOrderCatalogCodeDroDown.control.reset();
						delete this.searchOrderCatalogCodeDroDown.pageConfigV2.search_text;
						this.searchOrderCatalogCodeDroDown.displayedOptions = [];
						this.searchOrderCatalogCodeDroDown.loadDataFromServerV2();
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	private showMedicationOrderConfirmation() {
		const confirmationMessageList = this.medicationOrderConfirmationList.filter(text => text !== "");
		const messages = confirmationMessageList.map((text, index) => `${index + 1}.) ${text}`);
		const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
		messages.unshift(successMessage);
		this.utilityService.showSnackBarCloseLabel(messages.toString());
	}

	public updateTotalSelfPayPrice(price: number, position: number) {
		this.totalIndividualSelfPayPrice[position] = 0;
		this.totalIndividualSelfPayPrice[position] = price;
		this.calculateTotalSelfPayPrice();
	}

	public calculateTotalSelfPayPrice() {
		this.totalSelfPayPrice.set(
			this.totalIndividualSelfPayPrice.reduce((acc, value) => {
				if (!value) {
					value = 0;
				}
				return acc + value;
			}, 0)
		);
	}

	public fetchPlacedOrders() {
		this.placedOrdersList = [];

		this.placedOrderSearchSubscription?.unsubscribe();

		this.isPlacedOrdersLoading = true;

		this.placedOrderSearchSubscription = this.patientOrderWrapperService
			.getPlacedPatientOrders(this.currentPatientVisit.visitIdUlid, this.placedOrdersFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => ((this.isPlacedOrdersLoading = false), this._cdr.markForCheck()))
			)
			.subscribe({
				next: res => {
					if (res) {
						this.placedOrdersList = res.content ?? [];
						this.placedOrdersList.forEach(row => {
							if (row.procedure.length > 0) {
								row.procedure.forEach(procedure => {
									procedure.order_no = row.order_no;
								});
							}
						});

						const normalOrderData = this.placedOrdersList.filter(element => !element.patient_medical_package);
						const medicalpackageOrders = this.placedOrdersList
							.filter(element => element.patient_medical_package)
							.reduce((newObj, value) => {
								if (newObj[value.patient_medical_package!.id]) {
									newObj[value.patient_medical_package!.id] = {
										...newObj[value.patient_medical_package!.id],
										radiology: [...newObj[value.patient_medical_package!.id].radiology, ...value.radiology],
										lab: [...newObj[value.patient_medical_package!.id].lab, ...value.lab],
										procedure: [...newObj[value.patient_medical_package!.id].procedure, ...value.procedure],
										supply: [...newObj[value.patient_medical_package!.id].supply, ...value.supply],
										medication: [...newObj[value.patient_medical_package!.id].medication, ...value.medication],
										customs: [...newObj[value.patient_medical_package!.id].customs, ...value.customs]
									};
								} else {
									newObj[value.patient_medical_package!.id] = value;
								}

								return newObj;
							}, {} as any);

						const result = {
							...this.placedOrdersList[0],
							organization_uuid: this.currentPatientVisit.organizationIdUlid,
							radiology: this.flattenArray(normalOrderData.map(row => row.radiology)),
							lab: this.flattenArray(normalOrderData.map(row => row.lab)),
							procedure: this.flattenArray(normalOrderData.map(row => row.procedure)),
							supply: this.flattenArray(normalOrderData.map(row => row.supply)),
							medication: this.flattenArray(normalOrderData.map(row => row.medication)),
							nutrition: this.flattenArray(normalOrderData.map(row => row.nutrition))
						};

						this.placedMedicalPackageForms = new FormArray<FormGroup<PatientOrderForm>>([]);

						for (const [key, value] of Object.entries(medicalpackageOrders)) {
							const filteredMedicalOrders = value as PatientOrderViewModel;

							const data = {
								...filteredMedicalOrders,
								organization_uuid: this.currentPatientVisit.organizationIdUlid,
								radiology: this.flattenArray(filteredMedicalOrders.radiology),
								lab: this.flattenArray(filteredMedicalOrders.lab),
								procedure: this.flattenArray(filteredMedicalOrders.procedure),
								supply: this.flattenArray(filteredMedicalOrders.supply),
								medication: this.flattenArray(filteredMedicalOrders.medication),
								nutrition: this.flattenArray(filteredMedicalOrders.nutrition)
							};

							this.placedMedicalPackageForms.push(
								PatientOrderFormModel.getMappedForm(data, null, PatientOrderTpeEnum.PATIENT_ORDER)
							);
							this.customMedicalPackagePriceTotal.set(
								this.placedMedicalPackageForms.value
									.filter(element => element.patient_medical_package?.is_custom_price)
									.map(element => element.patient_medical_package?.total_package_price ?? 0)
									.reduce((a, b) => a + b, 0)
							);
						}

						this.createdAt = result.created_at ?? "";
						this.createdBy = result.created_by_name ?? "";

						try {
							this.placedPatientOrderForm = PatientOrderFormModel.getMappedForm(
								result,
								null,
								PatientOrderTpeEnum.PATIENT_ORDER
							);
						} catch (error) {
							console.error(error);
						}
					}
				},
				error: err => {
					console.error(err);
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public radiologyUpdate(data: FormGroup<PatientOrderRadiologyForm>) {
		const radiologyOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);

		if (radiologyOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());

			const mappedData = PatientOrderFormModel.mapFromViewModel(radiologyOrderData);

			patientOrderForm.patchValue(mappedData);

			const newFG = this.fb.group(new PatientOrderRadiologyForm());

			newFG.patchValue(data.getRawValue());

			patientOrderForm.controls.radiology.controls.items.clear();

			patientOrderForm.controls.radiology.controls.items.push(newFG);

			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);

			this.updateClicked.next(payload);
		}
	}

	public procedureUpdate(data: FormGroup<PatientOrderProcedureForm>) {
		const procedureOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);

		if (procedureOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());

			const mappedData = PatientOrderFormModel.mapFromViewModel(procedureOrderData);

			patientOrderForm.patchValue(mappedData);

			const newFG = this.fb.group(new PatientOrderProcedureForm());

			newFG.patchValue(data.getRawValue());

			patientOrderForm.controls.procedure.controls.items.clear();

			patientOrderForm.controls.procedure.controls.items.push(newFG);

			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);

			this.updateClicked.next(payload);
		}
	}

	public labOrderUpdate(data: FormGroup<PatientOrderLabForm>) {
		const labOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);
		if (labOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());
			const mappedData = PatientOrderFormModel.mapFromViewModel(labOrderData);
			patientOrderForm.patchValue(mappedData);
			const newFG = this.fb.group(new PatientOrderLabForm());
			newFG.patchValue(data.getRawValue());
			patientOrderForm.controls.lab.controls.items.clear();
			patientOrderForm.controls.lab.controls.items.push(newFG);
			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);
			this.updateClicked.next(payload);
		}
	}

	public supplyOrderUpdate(data: FormGroup<PatientOrderSupplyForm>) {
		const supplyOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);
		if (supplyOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());
			const mappedData = PatientOrderFormModel.mapFromViewModel(supplyOrderData);
			patientOrderForm.patchValue(mappedData);
			const newFG = this.fb.group(new PatientOrderSupplyForm());
			newFG.patchValue(data.getRawValue());
			patientOrderForm.controls.supply.controls.items.clear();
			patientOrderForm.controls.supply.controls.items.push(newFG);
			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);
			this.updateClicked.next(payload);
		}
	}

	public medicationOrderUpdate(data: FormGroup<PatientOrderMedicationForm>) {
		const medicationOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);
		if (medicationOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());
			const mappedData = PatientOrderFormModel.mapFromViewModel(medicationOrderData);
			patientOrderForm.patchValue(mappedData);
			const newFG = this.fb.group(new PatientOrderMedicationForm());
			const prescriptionItem = data.controls.prescription_item.getRawValue();
			const medicationData = data.getRawValue();
			newFG.patchValue(medicationData);

			prescriptionItem.forEach((prescription_item: any) => {
				const newPrescriptionFG = this.fb.group(new MedicationPrescriptionForm());
				newPrescriptionFG.patchValue(prescription_item);
				prescription_item.conditions.forEach((conditions: any) => {
					const newConditionsFG = this.fb.group(new PrescriptionConditionForm());
					newConditionsFG.patchValue(conditions);
					newPrescriptionFG.controls.conditions.push(newConditionsFG);
				});
				newFG.controls.prescription_item.push(newPrescriptionFG);
			});

			patientOrderForm.controls.medication.controls.items.clear();
			patientOrderForm.controls.medication.controls.items.push(newFG);
			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);
			this.updateClicked.next(payload);
		}
	}

	public nutritionOrderUpdate(data: FormGroup<PatientOrderNutritionFormGroup>) {
		const nutritionOrderData = this.placedOrdersList.find(row => row.order_no === data.controls.order_id.value);
		if (nutritionOrderData) {
			const patientOrderForm = this.fb.group(new PatientOrderForm());
			const mappedData = PatientOrderFormModel.mapFromViewModel(nutritionOrderData);
			patientOrderForm.patchValue(mappedData);
			const newFG = this.fb.group(new PatientOrderNutritionFormGroup());
			newFG.patchValue(data.getRawValue());
			patientOrderForm.controls.nutrition.controls.items.clear();
			patientOrderForm.controls.nutrition.controls.items.push(newFG);
			const payload = PatientOrderPayload.mapFromFormModel(patientOrderForm.getRawValue() as PatientOrderFormModel);
			this.updateClicked.next(payload);
		}
	}

	private updatePatientOrder(orderId: number, payload: PatientOrderPayload) {
		this.patientOrderWrapperService
			.updatePatientOrder(orderId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "opd");

					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public resetPlaceOrderForm() {
		this.initializeForm();
		this.resetCreateOrder = !this.resetCreateOrder;
		this.selectedCatalogs = [];
		this.catalogChips.forEach(row => {
			delete row.status;
			if (row.isClicked === true) {
				if (row.id === "medication") {
					this.blockingOrder(false);
				}
			}
			row.isClicked = false;
		});
	}

	public investigationIsOpened() {
		this.checkOverflow();
	}

	public checkOverflow() {
		setTimeout(() => {
			const scrollContent = document.getElementById("scrollContainer");
			if (scrollContent?.scrollWidth) {
				this.isOverflowedHorizontally = scrollContent.scrollWidth > scrollContent.clientWidth;
				this.isLeftScrollEnd = scrollContent && scrollContent.scrollLeft === 0;
				const contentWidth = scrollContent.scrollWidth;
				const containerWidth = scrollContent.clientWidth;
				this.isRightScrollEnd = scrollContent && containerWidth - scrollContent.scrollLeft === contentWidth;
			}
		}, 0);
	}

	public scroll(distance: number) {
		const scrollContent = document.getElementById("scrollContainer");
		if (scrollContent) {
			scrollContent.scrollLeft += distance;
			this.isLeftScrollEnd = scrollContent.scrollLeft === 0;
			const contentWidth = scrollContent.scrollWidth;
			const containerWidth = scrollContent.clientWidth;
			this.isRightScrollEnd = containerWidth + scrollContent.scrollLeft === contentWidth;
		}
	}

	public getSeverityList() {
		this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.severityList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

	public getConsentStatus(data: boolean) {
		this.isDrugConsent = data;
	}

	public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

	public medicationOrderConfirmation(testList: string[]) {
		this.medicationOrderConfirmationList = [...testList];
	}

	public getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.outletsList = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public setSelectedCatalog(event: IChipSet[]) {
		this.selectedCatalogs = [...event];
	}

	public openFavoriteModal() {
		this.matDialog
			.open(PatientOrderFavoritesComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				height: MODAL_HEIGHT_LG,
				data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {
					if (rowsData) {
						this.patientOrderForm = PatientOrderFormModel.getMappedForm(
							rowsData,
							this.patientOrderForm,
							PatientOrderTpeEnum.PATIENT_ORDER,
							false
						);
						this.patchOrders();
					}
				}
			});
	}

	public openReorderModal() {
		this.matDialog
			.open(ReorderComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				data: {
					orderData: this.placedOrdersList,
					severityList: this.severityList,
					outletsList: this.outletsList,
					masterTypes: this.masterTypes,
					staffTypes: this.staffTypes
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {
					this.reOrderList = rowsData;
				}
			});
	}

	private patchOrders() {
		if (this.patientOrderCreateComp) {
			this.isLoading = true;
			this.patientOrderCreateComp.catalogChips.forEach(row => {
				if (row.id === "radiology" && this.patientOrderForm.controls.radiology.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}

				if (row.id === "lab" && this.patientOrderForm.controls.lab.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}

				if (row.id === "supply" && this.patientOrderForm.controls.supply.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}

				if (row.id === "procedure_service" && this.patientOrderForm.controls.procedure.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}

				if (row.id === "medication" && this.patientOrderForm.controls.medication.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}

				if (row.id === "nutrition" && this.patientOrderForm.controls.nutrition.controls.items.length) {
					this.patientOrderCreateComp.patchOrders(row);
				}
			});
			this.isLoading = false;
		}
	}

	checkCurrentNurseVisit() {
		if (this.currentStaffDetails.isDoctor === false && this.currentStaffDetails.isSuperAdmin === false) {
			return (this.staff_uuid = this.currentStaffDetails.staffIdUlid);
		} else {
			return (this.staff_uuid = "");
		}
	}

	private fetchPreviousVisitMedicationAlert() {
		this.patientOrderWrapperService
			.checkPreviousVisitMedicationAlert({ patient_uuid: this.currentPatientVisit.patientIdUlid, type: "OPD" })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => (this.displayPreviousVisitMedicationAlert = res.notify ?? false)
			});
	}

	public openMedicalPackagesDialog(): void {
		this.matDialog
			.open(MedicalPackagesDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				height: MODAL_HEIGHT_LG,
				data: {}
			})
			.afterClosed()
			.pipe(
				this.pickFirstOrUntil(),
				tap(() => {
					this._refreshActiveMedicalPackageCount$.next();
				}),
				filter(Boolean)
			)
			.subscribe({
				next: () => {
					this.fetchPlacedOrders();
				}
			});
	}

	public cancelMedicalPackage(data: FormGroup<PatientOrderForm>) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("are_you_sure_you_want_to_cancel", {}, "opd"),
					title: this.translocoService.selectTranslate("cancel_all_order", {}, "opd"),
					deleteActionCallback: (reason: string) =>
						this.patientOrderWrapperService.cancelMedicalPackage(data.value.order_no!, reason),
					successMsg: this.translocoService.translate("the_order_s_has_been_cancelled_successfully", {}, "opd"),
					isNote: true,
					confirmText: this.translocoService.translate("confirm", {}, "opd")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil(), filter(Boolean))
			.subscribe({
				next: () => {
					this.fetchPlacedOrders();
				}
			});
	}
}
