import { catchError, EMPTY, finalize, forkJoin, map, Observable, of, switchMap, tap } from "rxjs";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getCurrentDateTime } from "@shared/functions";
import {
	IMasterDataEnumType,
	IMasterDataEnumTypeV2,
	IReportOpdAndIpdReportFilters,
	MasterDataEnumTypeForm,
	MasterDataEnumTypeFormV2,
	ReportOpdAndIpdReportFiltersForm
} from "@shared/models/forms/report-opd-report-filters.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IMedicalCodeFilter } from "@shared/models/interfaces/filters/IMedicalCodeFilters";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { ReportOpdAndIpdAppointmentDetailPayload } from "@shared/models/payload/report-opd-and-ipd-appointment-detail-report.payload";
import { ReportOpdAndIpdDoctorItemTypePayload } from "@shared/models/payload/report-opd-and-ipd-doctor-Item-type-report.payload";
import { ReportOpdAndIpdIcdDetailReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-detail-report.payload";
import { ReportOpdAndIpdIcdSummaryReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-summary-report.payload";
import { ReportOpdAndIpdIcdVnReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-vn-report.payload";
import { ReportOpdAndIpdORRequestPayload } from "@shared/models/payload/report-opd-and-ipd-or-request-report.payload";
import { ReportOpdAndIpdOrderDetailReportPayload } from "@shared/models/payload/report-opd-and-ipd-order-detail-report.payload";
import { ReportOpdAndIpdOrderSummaryReportPayload } from "@shared/models/payload/report-opd-and-ipd-order-summary-report.payload";
import { ReportOpdAndIpdPatientManagementPayload } from "@shared/models/payload/report-opd-and-ipd-patient-management-report.payload";
import { ReportOpdAndIpdVisitStatistiesReportPayload } from "@shared/models/payload/report-opd-and-ipd-visit-statistics-report.payload";
import { ReportOpdAndIpdVnDetailPayload } from "@shared/models/payload/report-opd-and-ipd-vn-detail-report.payload";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RegistrationReportHelper, REPORT_OPTIONS } from "../shared/report-helper/registration-report.helper";
import { ReportsLanguageService } from "../shared/services/language.service";

export enum VISIT_STATISTIC_CONDITION_OPTIONS {
	DEPARTMENT = "Department",
	DEPARTMENT_AND_PAYOR_PLAN = "Department & Payor Plan",
	DEPARTMENT_AND_STATION = "Department & Station",
	STATION_AND_DOCTOR = "Station & Doctor",
	VISIT_PRIORITY = "Visit Priority",
	// EMPLOYEE_DEPARTMENT = "Employee Department",
	VISIT_TYPE = "Visit Type"
}
@Component({
	selector: "app-opd-and-ipd-report-filters",
	templateUrl: "./opd-and-ipd-report-filters.component.html",
	styleUrls: ["./opd-and-ipd-report-filters.component.scss"],
})
export class OpdAndIpdReportFiltersComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("departmentSelect") private _departmentSelect: SelectComponent;
	@ViewChild("stationSelect") private _stationSelect: SelectComponent;
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;
	@ViewChild("payorPlanSelect") private _payorPlanSelect: SelectComponent;
	@ViewChild("doctorOrderSummerySelect") private _doctorOrderSummerySelect: SelectComponent;
	@ViewChild("nurseStationSelect") private _nurseStationSelect: SelectComponent;

	// eslint-disable-next-line @angular-eslint/no-input-rename
	@Input({ required: true, alias: "reportType" }) set _reportType(value: REPORT_OPTIONS) {
		this.reportType = value;
		this._resetFormToDefault();
	}
	@Input({ required: true }) facilityResourceType: number;
	@Input({ required: true }) stationType: number;
	@Input({ required: true }) organizationId: string;
	@Input({ required: true }) medicalPartyType: number[];

	protected reportType: REPORT_OPTIONS;
	protected isLoading: boolean = false;
	protected opdAndIpdReportFiltersForm: FormGroup<IReportOpdAndIpdReportFilters> = new FormGroup(
		new ReportOpdAndIpdReportFiltersForm()
	);
	protected institutionApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		pageConfig.q.filters = {
			status: true
		};
		return this._hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = {
			parentMsoIdUlid: this.opdAndIpdReportFiltersForm.controls.institutionUuid.value,
			department: search
		};
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search, title: search };

		// if (!this.opdAndIpdReportFiltersForm.value.institutionUuid) return of([]);
    this.isDepartmentReset = !this.isDepartmentReset;
		
		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected stationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];

		// Prepare department IDs based on available data
		const departmentUuids = this.opdAndIpdReportFiltersForm.value.departmentUuids || [];
		const departmentUuid = this.opdAndIpdReportFiltersForm.value.departmentUuid;
		let departmentIdUlids = [...departmentUuids];
		if (departmentUuid) {
			departmentIdUlids.push(departmentUuid);
		}

		//if (!this.opdAndIpdReportFiltersForm.value.institutionUuid || !departmentIdUlids) return of([]);

		pageConfig.q.filters = {
			hospital: this.opdAndIpdReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: departmentIdUlids,
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};

		pageConfig.q.searches = {
			title: search,
			name: search,
			lastName: search
		};

    this.isStationReset = !this.isStationReset;
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			hospital: this.opdAndIpdReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: this.opdAndIpdReportFiltersForm.value.departmentUuids ?? [],
			facilityResourceType: this.facilityResourceType,
			status: true
		};

    this.isDoctorReset = !this.isDoctorReset;
		return this._opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	protected staffListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			organizationIdUlid: this.organizationId,
			medicalPartyTypes: this.medicalPartyType,
			status: true
		};

		return this._staffWrapperService.getAllStaffAutoComplete(this.organizationId, pageConfig).pipe(
      map((data: AutoCompleteOption<any>[]) => {
        data.map(_x => _x.id = _x.data.personDetailIdUlid); /* based on requirement id overwritten by personDetail id */
				return data;
			}),
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	//
	protected diagnosisParentApi = (filter: ICommonFiltersV2) => {
		return this._sharedWrapperService.getAuoCompleteMedicalCodeParentName(filter).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected diagnosisChildApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this._sharedWrapperService.getAuoCompleteMedicalCodeChildCodeId(filter).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected payorPlanListApi = (filter: ICommonFiltersV2) => {
		const paymentTypes: Map<PaymentTypeEnum, boolean> = new Map();

		this.opdAndIpdReportFiltersForm.value.paymentTypes
			?.filter(element => element.checked)
			.forEach(element => {
				paymentTypes.set(element.metaData?.label! as PaymentTypeEnum, true);
			});

		filter.search_in = "plan_code,plan_name";

		return this._payerTypeWrapperService.getPayorPlansApi(filter, paymentTypes).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected visitCompleteReasonTypesApi = (filter: ICommonFilters, search: string) => {
		return this._autocompleteService.getMasterType(MasterDataEnum.VISIT_COMPLETE_REASON).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected billingCodeApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "english_name,local_name";

		return this._corpPatientBillingCodeWrapperService.getatientBillingItemAutocomplete(filter).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected icdDiagnosisParentFilter: IMedicalCodeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "code_name",
		search_text: "ICD "
	};
	protected icdDiagnosisChildFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	protected currentLanguage$ = this._translocoService.langChanges$;

	protected readonly dateChoicesRadioData: Array<IRadio> = this._registrationReportHelper.dateChoicesRadioData;
	protected readonly REPORT_OPTIONS = REPORT_OPTIONS;
	protected readonly todayDate = getCurrentDateTime();
	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	public selectedVisitStatisicReportOptions: Array<AutoCompleteOption<any>> = [];
	public reportVisitStatiscTypeFormControl: FormControl<VISIT_STATISTIC_CONDITION_OPTIONS> = new FormControl();
	public selectedVisitStatiscReports: VISIT_STATISTIC_CONDITION_OPTIONS;
	public VISIT_STATISTIC_CONDITION_OPTIONS = VISIT_STATISTIC_CONDITION_OPTIONS;
	public isDisableAgeGroup = false;
	public itemsTypeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			displayValue$: this._translocoService.selectTranslate("Service", {}, "ipd"),
			data: "Service",
			value: "Service"
		},
		{
			id: 2,
			displayValue$: this._translocoService.selectTranslate("Medication", {}, "ipd"),
			data: "Medication",
			value: "Medication"
		},
		{
			id: 3,
			displayValue$: this._translocoService.selectTranslate("IPD", {}, "ipd"),
			data: "Supply",
			value: "Supply"
		},
		{
			id: 4,
			displayValue$: this._translocoService.selectTranslate("Nutrition", {}, "ipd"),
			data: "Nutrition",
			value: "Nutrition"
		},
		{
			id: 5,
			displayValue$: this._translocoService.selectTranslate("Lab", {}, "ipd"),
			data: "Lab",
			value: "Lab"
		},
		{
			id: 6,
			displayValue$: this._translocoService.selectTranslate("Radiology", {}, "ipd"),
			data: "Radiology",
			value: "Radiology"
		},
		{
			id: 7,
			displayValue$: this._translocoService.selectTranslate("Custom", {}, "ipd"),
			data: "Custom",
			value: "Custom"
		}
	];
	public selectedItemTypes: any;
	//["Service", "Medication", "Supply", "Nutrition", "Lab", "Radiology", "Custom"]
	public orderSourcesOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			displayValue$: this._translocoService.selectTranslate("IPD", {}, "ipd"),
			data: "IPD",
			value: "IPD"
		},
		{
			id: 2,
			displayValue$: this._translocoService.selectTranslate("OPD", {}, "ipd"),
			data: "OPD",
			value: "OPD"
		}
	];
	public selectedOrderSources: any;

	public orderItemStatusOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			displayValue$: this._translocoService.selectTranslate("Pending", {}, "ipd"),
			data: "pending",
			value: "pending"
		},
		{
			id: 2,
			displayValue$: this._translocoService.selectTranslate("Cancelled", {}, "ipd"),
			data: "cancelled",
			value: "cancelled"
		},
		{
			id: 3,
			displayValue$: this._translocoService.selectTranslate("Confirmed", {}, "ipd"),
			data: "confirmed",
			value: "confirmed"
		}
	];
	public selectedOrderItemStatus: any;
	public currentLanguage: any;

	protected paymentType$: Observable<IRadio[]> = this._masterDataService
		.getMasterTypes(MasterDataEnum.PAYMENT_TYPES)
		.pipe(
			map(res => {
				const masterDataItems = res.items as any;
				//@ts-ignore
				const paymentTypeData: IRadio[] = masterDataItems.map((item, index) => ({
					label: item.label,
					value: item.idInt,
					checked: index === 0
				}));

				if (paymentTypeData.length > 0) {
					this.opdAndIpdReportFiltersForm.controls.paymentType.setValue(paymentTypeData[0].value);
				}

				return paymentTypeData;
			})
		);

  public isDepartmentReset: boolean = false;
  public isStationReset: boolean = false;
  public isDoctorReset: boolean = false;

	constructor(
		private _sharedWrapperService: SharedWrapperService,
		private _registrationReportHelper: RegistrationReportHelper,
		private _hospitalWrapperService: HospitalWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _cdr: ChangeDetectorRef,
		private _masterDataService: MasterDataService,
		private _reportWrapperService: ReportWrapperService,
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _autocompleteService: AutocompleteService,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _corpPatientBillingCodeWrapperService: CorpPatientBillingCodeWrapperService,
		private _languageService: ReportsLanguageService,
		private _staffWrapperService: StaffWrapperService
	) {
		super();
	}

	ngOnInit() {
		this._getAllCheckBoxesTypeEnum();
		this._subscribeGenerateReportTrigger();

		this.subscribeToVisitOrAdmitDateTypeChanges();

		this.opdAndIpdReportFiltersForm.controls.reportSelectedLangs.setValue("en");
		this._languageService.selectedLanguage$.subscribe(language => {
			this.handleLanguageChange(language);
		});

		this.setupVisitStatisicReportSubscription();
	}

	private subscribeToVisitOrAdmitDateTypeChanges() {
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateType.setValue("Current Date");

		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateType.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			switch (res) {
				case "Current Date": {
					this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateRange.removeValidators(Validators.required);
					this.opdAndIpdReportFiltersForm.controls.visitOrAdmitExactDate.addValidators(Validators.required);

					break;
				}
				case "Date Range": {
					this.opdAndIpdReportFiltersForm.controls.visitOrAdmitExactDate.removeValidators(Validators.required);
					this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateRange.addValidators(Validators.required);
				}
			}

			this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateRange.reset();
			this.opdAndIpdReportFiltersForm.controls.visitOrAdmitExactDate.reset();
		});
	}


	ngOnChanges(changes: SimpleChanges): void {
		if (changes["reportType"] && !changes["reportType"].firstChange) {
			this._resetFormToDefault();
			if (this.opdAndIpdReportFiltersForm) {
				this.opdAndIpdReportFiltersForm.controls["visitOrAdmitDateType"].setValue("Current Date");
				this.opdAndIpdReportFiltersForm.controls.reportSelectedLangs.setValue("en");
			}
		}
	}

	handleLanguageChange(language: any) {
		if (!language || language.value == null) {
			return;
		}
		this.opdAndIpdReportFiltersForm.controls.reportSelectedLangs.setValue(language.value);
	}

	protected institutionSelectionChanges(data: AutoCompleteOption<IHospital>): void {
		this.opdAndIpdReportFiltersForm.controls.departmentUuids.reset();
		this.opdAndIpdReportFiltersForm.controls.departmentUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.stationUuids.reset();
		this.opdAndIpdReportFiltersForm.controls.stationUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.doctorUuid.reset();

		if (this._departmentSelect) this._departmentSelect.loadDataFromServer();
		if (this._stationSelect) this._stationSelect.loadDataFromServer();
		if (this._doctorSelect) this._doctorSelect.loadDataFromServer();

    this.isDepartmentReset = !this.isDepartmentReset;
	}

	protected departmentSelectionChanges(data: AutoCompleteOption<IDepartment>): void {
		this.opdAndIpdReportFiltersForm.controls.stationUuids.reset();
		this.opdAndIpdReportFiltersForm.controls.stationUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.doctorUuid.reset();

		if (this._stationSelect) this._stationSelect.loadDataFromServer();
		if (this._doctorSelect) this._doctorSelect.loadDataFromServer();
		if (this._nurseStationSelect) this._nurseStationSelect.loadDataFromServer();

		this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
	}

	protected stationSelectionChanges(data: AutoCompleteOption<INurseStation>): void {}

	protected payorPlanChanges(data: AutoCompleteOption<any>): void {
		this.opdAndIpdReportFiltersForm.controls.payorPlanName.setValue(data.value as string);
	}

	protected billingCodeChanges(data: AutoCompleteOption<ICorpPatientBillingCode>): void {
		this.opdAndIpdReportFiltersForm.controls.patientBillingCode.setValue(data.data?.code_id);
	}

	protected icdDiagnosisValueChanges(icdData: {
		id: { parent: number; child: any[] };
		value: { parent: string | number | boolean; child: string | number | boolean[] };
		data: { parent: any; child: any[] };
	}) {
		this.opdAndIpdReportFiltersForm.controls.icdType.setValue(
			icdData.data.child.length ? (icdData.data?.parent?.code_id as string) : null
		);
		this.opdAndIpdReportFiltersForm.controls.icdChildData.setValue(
			icdData.data.child.length ? icdData.data.child : null
		);
	}

	public orderSourceChanges(datas: AutoCompleteOption<string>[]): void {
		this.selectedOrderSources = datas.map(data => data.data);
		this.opdAndIpdReportFiltersForm.controls.orderSource.setValue(this.selectedOrderSources);
	}

	public orderItemStatusChange(datas: any): void {
		this.opdAndIpdReportFiltersForm.controls.orderItemStatus.setValue(datas.value);
	}

	public orderItemTypeChange(datas: AutoCompleteOption<string>[]): void {
		this.selectedItemTypes = datas.map(data => data.data);
		this.opdAndIpdReportFiltersForm.controls.itemType.setValue(this.selectedItemTypes);
	}

	private _listenAgeGroupCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.ageGroupAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.isDisableAgeGroup = !!res;
		});
	}

	private _getAllCheckBoxesTypeEnum(): void {
		this.isLoading = true;

		forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.GENDER),
			this._masterDataService.getMasterTypes(MasterDataEnum.VISIT_STATUS),
			this._masterDataService.getMasterTypes(MasterDataEnum.PAYMENT_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.BILLING_STATUS),
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SEVERITY }),
			this._masterDataService.getMasterTypes(MasterDataEnum.VISIT_TYPES)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe(([resGender, resVisitStatus, resPaymentType, resBillingStatus, resPriorityType, resVisitTypes]) => {
				this._mapGenderTypeEnumToForm(resGender.items);
				this._mapVisitStatusEnumToForm(resVisitStatus.items);
				this._mapPaymentTypeEnumToForm(resPaymentType.items);
				this._mapBillingStatusEnumToForm(resBillingStatus.items);
				this._mapPriorityTypeEnumToForm(resPriorityType);
				this._mapVisitTypeEnumToForm(resVisitTypes.items);

				this._subscribeServiceTypeCheckboxesBehavior();
				this._subscribePatientTypeCheckboxesBehavior();
				this._subscribePatientManagementTypeCheckboxesBehavior();
				this._subscribeOrderStatusboxesBehavior();
				this._subscribeORReqStatusboxesBehavior();
				this._listenAgeGroupCheckboxesBehavior();
			});
	}

	private _mapGenderTypeEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const genderTypeForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.genderTypes.push(genderTypeForm);
		}
	}

	private _mapVisitStatusEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const visitStatus: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.visitStatuses.push(visitStatus);
		}

		this._subscribeVisitStatusCheckboxesBehavior();
	}

	private _subscribeVisitStatusCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.visitStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.opdAndIpdReportFiltersForm.controls.visitStatuses.controls) {
				formGroup.patchValue({
					checked: res
				});
			}
		});

		this.opdAndIpdReportFiltersForm.controls.visitStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.opdAndIpdReportFiltersForm.controls.visitStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _mapPaymentTypeEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const paymentTypeForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.paymentTypes.push(paymentTypeForm);
		}

		this._subscribePaymentTypeCheckboxesBehavior();
		this._subscribePaymentTypeRadioBehavior();
	}

	private _subscribePaymentTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.paymentTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.opdAndIpdReportFiltersForm.controls.paymentTypes.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}

			setTimeout(() => {
				this._payorPlanSelect?.loadDataFromServerV2();
			}, 0);
		});

		this.opdAndIpdReportFiltersForm.controls.paymentTypes.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.opdAndIpdReportFiltersForm.controls.paymentTypeAll.setValue(!isSomeUnchecked, { emitEvent: false });
			this.opdAndIpdReportFiltersForm.controls.payorPlan.setValue(null);
			this.opdAndIpdReportFiltersForm.controls.payorPlanName.setValue(null);

			setTimeout(() => {
				this._payorPlanSelect?.loadDataFromServerV2();
			}, 0);
		});
	}

	private _subscribePaymentTypeRadioBehavior(): void {}

	private _mapBillingStatusEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const billingStatusForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.billingStatuses.push(billingStatusForm);
		}

		this._subscribeBillingStatusCheckboxesBehavior();
	}

	private _subscribeBillingStatusCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.billingStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.opdAndIpdReportFiltersForm.controls.billingStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}
		});

		this.opdAndIpdReportFiltersForm.controls.billingStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.opdAndIpdReportFiltersForm.controls.billingStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _mapPriorityTypeEnumToForm(datas: Array<AutoCompleteOption<any>>): void {
		for (const enumData of datas) {
			const priorityTypeForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.priorityTypes.push(priorityTypeForm);
		}

		this._subscribePriorityTypeCheckboxesBehavior();
	}

	private _subscribePriorityTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.priorityTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.opdAndIpdReportFiltersForm.controls.priorityTypes.controls) {
				formGroup.patchValue({
					checked: res
				});
			}
		});

		this.opdAndIpdReportFiltersForm.controls.priorityTypes.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.opdAndIpdReportFiltersForm.controls.priorityTypeAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _subscribeServiceTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.serviceTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.opdAndIpdReportFiltersForm.controls.serviceTypeIpd.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.serviceTypeOpd.patchValue(res);
		});

		this.opdAndIpdReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(res.serviceTypeIpd && res.serviceTypeOpd);

			this.opdAndIpdReportFiltersForm.controls.serviceTypeAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	private _subscribePatientTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.patientTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.opdAndIpdReportFiltersForm.controls.patientTypeNew.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.patientTypeOld.patchValue(res);
		});

		this.opdAndIpdReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(res.patientTypeNew && res.patientTypeOld);

			this.opdAndIpdReportFiltersForm.controls.patientTypeAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	_subscribePatientManagementTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.patientManagementTypeAll.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				this.opdAndIpdReportFiltersForm.controls.patientManagementTypeConsult.patchValue(res);
				this.opdAndIpdReportFiltersForm.controls.patientManagementTypeTransfer.patchValue(res);
			});

		this.opdAndIpdReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(res.patientManagementTypeConsult && res.patientManagementTypeTransfer);

			this.opdAndIpdReportFiltersForm.controls.patientManagementTypeAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	private _subscribeOrderStatusboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.orderStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.opdAndIpdReportFiltersForm.controls.orderStatusPending.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orderStatusCancelled.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orderStatusCompleted.patchValue(res);
		});

		this.opdAndIpdReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(res.orderStatusPending && res.orderStatusCancelled && res.orderStatusCompleted);

			this.opdAndIpdReportFiltersForm.controls.orderStatusAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	private _subscribeORReqStatusboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.orRequestStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.opdAndIpdReportFiltersForm.controls.orRequestStatusPending.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orRequestStatusSchedule.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orRequestStatusReSchedule.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orRequestStatusCancelled.patchValue(res);
			this.opdAndIpdReportFiltersForm.controls.orRequestStatusCompleted.patchValue(res);
		});

		this.opdAndIpdReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(
				res.orRequestStatusPending &&
				res.orRequestStatusSchedule &&
				res.orRequestStatusReSchedule &&
				res.orRequestStatusCancelled &&
				res.orRequestStatusCompleted
			);

			this.opdAndIpdReportFiltersForm.controls.orRequestStatusAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	private _mapVisitTypeEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const billingStatusForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.opdAndIpdReportFiltersForm.controls.visitTypes.push(billingStatusForm);
		}

		this._subscribeVisitTypeCheckboxesBehavior();
	}

	private _subscribeVisitTypeCheckboxesBehavior(): void {
		this.opdAndIpdReportFiltersForm.controls.visitTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.opdAndIpdReportFiltersForm.controls.visitTypes.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}
		});

		this.opdAndIpdReportFiltersForm.controls.visitTypes.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.opdAndIpdReportFiltersForm.controls.visitTypeAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _subscribeGenerateReportTrigger(): void {
		this._registrationReportHelper.generateReportTrigger$
			.pipe(
				this.pickUntil(),
				switchMap(res => {
					if (
						this.opdAndIpdReportFiltersForm.invalid &&
						res != REPORT_OPTIONS.OR_REQUEST_REPORT &&
						res != REPORT_OPTIONS.PATIENT_MANAGEMENT_REPORT &&
						res != REPORT_OPTIONS.DOCTOR_ORDER_ITEM_TYPE_STATISTICS
					) {
						this.opdAndIpdReportFiltersForm.markAllAsTouched();
						this._cdr.markForCheck();
						this._utilityService.scrollToError();

						const errorRequiredMessage = this._translocoService.translate("visit_date_is_required", {}, "report");
						this._utilityService.displayErrorSnackbarWithMessage(errorRequiredMessage);

						return EMPTY;
					}

					return of(res);
				}),
				tap(() => {
					this._registrationReportHelper.setIsGenerating(true);
				}),
				switchMap(res => {
					let obs$: Observable<any> = EMPTY;

					switch (res) {
						case REPORT_OPTIONS.VN_REPORT: {
							obs$ = this._reportWrapperService.generateIcdVnReport(
								ReportOpdAndIpdIcdVnReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}
						case REPORT_OPTIONS.ICD_DETAILS_REPORT: {
							obs$ = this._reportWrapperService.generateIcdDetailReport(
								ReportOpdAndIpdIcdDetailReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}
						case REPORT_OPTIONS.ICD_SUMMARY_REPORT: {
							obs$ = this._reportWrapperService.generateIcdSummaryReport(
								ReportOpdAndIpdIcdSummaryReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.ORDER_ITEM_DETAILS_REPORT: {
							obs$ = this._reportWrapperService.generateOrderItemDetailsReport(
								ReportOpdAndIpdOrderDetailReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.ORDER_ITEM_SUMMARY_REPORT: {
							obs$ = this._reportWrapperService.generateOrderItemSummaryReport(
								ReportOpdAndIpdOrderSummaryReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.VISIT_STATISTICS_REPORT: {
							obs$ = this._reportWrapperService.generateVisitStatisReport(
								ReportOpdAndIpdVisitStatistiesReportPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.PATIENT_MANAGEMENT_REPORT: {
							obs$ = this._reportWrapperService.generatePatientManagementReport(
								ReportOpdAndIpdPatientManagementPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);
							break;
						}

						case REPORT_OPTIONS.OR_REQUEST_REPORT: {
							obs$ = this._reportWrapperService.generateORRequestReport(
								ReportOpdAndIpdORRequestPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);
							break;
						}

						case REPORT_OPTIONS.DOCTOR_ORDER_ITEM_TYPE_STATISTICS: {
							obs$ = this._reportWrapperService.generatBillingStatisticReport(
								ReportOpdAndIpdDoctorItemTypePayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.BILLING_STATISTICS_REPORT: {
							break;
						}

						case REPORT_OPTIONS.VN_DETAIL_REPORT: {
							obs$ = this._reportWrapperService.generateVNDetailReport(
								ReportOpdAndIpdVnDetailPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}

						case REPORT_OPTIONS.APPOINTMENT_DETAIL_REPORT: {
							obs$ = this._reportWrapperService.generateAppointmentDetailReport(
								ReportOpdAndIpdAppointmentDetailPayload.mapFromFormModel(this.opdAndIpdReportFiltersForm.value)
							);

							break;
						}
					}

					return obs$.pipe(
						finalize(() => {
							this._registrationReportHelper.setIsGenerating(false);
						}),
						catchError(err => {
							this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);

							return EMPTY;
						})
					);
				})
			)
			.subscribe({
				next: res => {
					const successMsg = this._translocoService.translate(
						res ?? "request_download_report_successfully",
						{},
						"report"
					);

					this._utilityService.showSnackBarCloseLabel(successMsg);
				}
			});
	}

	private _resetFormToDefault(): void {
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateType.setValue("Current Date");
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitExactDate.reset();
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitDateRange.reset();
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitStartTime.reset();
		this.opdAndIpdReportFiltersForm.controls.visitOrAdmitEndTime.reset();

		this.opdAndIpdReportFiltersForm.controls.institutionUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.departmentUuids.reset();
		this.opdAndIpdReportFiltersForm.controls.stationUuids.reset();
		this.opdAndIpdReportFiltersForm.controls.doctorUuid.reset();

		this.opdAndIpdReportFiltersForm.controls.completedType.reset();
		this.opdAndIpdReportFiltersForm.controls.patientBilling.reset();
		this.opdAndIpdReportFiltersForm.controls.patientBillingCode.reset();
		this.opdAndIpdReportFiltersForm.controls.payorPlan.reset();
		this.opdAndIpdReportFiltersForm.controls.payorPlanName.reset();

		this.opdAndIpdReportFiltersForm.controls.icdChildData.reset();
		this.opdAndIpdReportFiltersForm.controls.icdType.reset();
		this.opdAndIpdReportFiltersForm.controls.icdDiagnosisParent.reset();
		this.opdAndIpdReportFiltersForm.controls.icdDiagnosisChild.setValue([]);

		this.icdDiagnosisChildFilter.search_text = "";

		this.opdAndIpdReportFiltersForm.controls.orderDateType.setValue("Current Date");
		this.opdAndIpdReportFiltersForm.controls.orderDateExactDate.reset();
		this.opdAndIpdReportFiltersForm.controls.orderDateRange.reset();
		this.opdAndIpdReportFiltersForm.controls.orderDateStartTime.reset();
		this.opdAndIpdReportFiltersForm.controls.orderDateEndTime.reset();

		this.opdAndIpdReportFiltersForm.controls.orderSourcesId.reset();
		this.opdAndIpdReportFiltersForm.controls.orderSource.reset();
		this.opdAndIpdReportFiltersForm.controls.itemTypes.reset();
		this.opdAndIpdReportFiltersForm.controls.itemType.reset();
		this.opdAndIpdReportFiltersForm.controls.orderItemStatusId.reset();

		this.opdAndIpdReportFiltersForm.controls.patientTypeNew.reset();
		this.opdAndIpdReportFiltersForm.controls.patientTypeOld.reset();

		this.opdAndIpdReportFiltersForm.controls.ageGroupAll.reset();
		this.opdAndIpdReportFiltersForm.controls.ageGroupFrom.reset();
		this.opdAndIpdReportFiltersForm.controls.ageGroupTo.reset();
		this.opdAndIpdReportFiltersForm.controls.visitStatusAll.reset();
		this.opdAndIpdReportFiltersForm.controls.priorityTypeAll.reset();

		this.opdAndIpdReportFiltersForm.controls.paymentTypeAll.reset();
		this.opdAndIpdReportFiltersForm.controls.orderStatusAll.reset();
		this.opdAndIpdReportFiltersForm.controls.departmentUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.stationUuid.reset();
		this.opdAndIpdReportFiltersForm.controls.itemTypes.reset();

		this.opdAndIpdReportFiltersForm.controls.patientTypeNew.reset();
		this.opdAndIpdReportFiltersForm.controls.patientTypeOld.reset();
		this.opdAndIpdReportFiltersForm.controls.billingStatusAll.reset();
		this.opdAndIpdReportFiltersForm.controls.serviceTypeAll.reset();

		this.opdAndIpdReportFiltersForm.controls.reportSelectedLangs.reset();
	}

	setupVisitStatisicReportSubscription() {
		this.selectedVisitStatisicReportOptions = [
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT,
				value: "Department",
				displayValue$: this._translocoService.selectTranslate("department", {}, "report"),
				data: "Department"
			},
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_PAYOR_PLAN,
				value: "Department & Payor Plan",
				displayValue$: this._translocoService.selectTranslate("department_payor_plan", {}, "report"),
				data: "Department And Payer Plan"
			},
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_STATION,
				value: "Department & Station",
				displayValue$: this._translocoService.selectTranslate("department_station", {}, "report"),
				data: "Department And Station"
			},
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.STATION_AND_DOCTOR,
				value: "Station & Doctor",
				displayValue$: this._translocoService.selectTranslate("station_doctor", {}, "report"),
				data: "Station And Doctor"
			},
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.VISIT_PRIORITY,
				value: "Visit Priority",
				displayValue$: this._translocoService.selectTranslate("visit_priority", {}, "report"),
				data: "Visit Priority"
			},
			// {
			// 	id: VISIT_STATISTIC_CONDITION_OPTIONS.EMPLOYEE_DEPARTMENT,
			// 	value: "Employee Department",
			// 	displayValue$: this._translocoService.selectTranslate("employee_department", {}, "report"),
			// 	data: "Employee Department"
			// },
			{
				id: VISIT_STATISTIC_CONDITION_OPTIONS.VISIT_TYPE,
				value: "Visit Type",
				displayValue$: this._translocoService.selectTranslate("visit_type", {}, "report"),
				data: "Visit Type"
			}
		];

		this.reportVisitStatiscTypeFormControl.setValue(this.selectedVisitStatisicReportOptions.at(0)?.id);
		this.opdAndIpdReportFiltersForm.controls.report_type.setValue(this.selectedVisitStatisicReportOptions[0].data);

		this.reportVisitStatiscTypeFormControl.valueChanges.subscribe(value => {
			this.selectedVisitStatiscReports = value;
			const selectedOption = this.selectedVisitStatisicReportOptions.find(option => option.id === value);
			if (selectedOption) {
				this.opdAndIpdReportFiltersForm.controls.report_type.setValue(selectedOption.data);

				this._resetFormToDefault();
			}
		});
	}
}
