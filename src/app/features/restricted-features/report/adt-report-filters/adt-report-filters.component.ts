import { catchError, EMPTY, finalize, forkJoin, Observable, of, switchMap, tap } from "rxjs";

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
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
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
	IReportAdtANReportFilters,
	MasterDataEnumTypeForm,
	MasterDataEnumTypeFormV2,
	ReportAdtANReportFiltersForm
} from "@shared/models/forms/report-adt-an-report-filters.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { ReportAdtAdmitStatisticsReportPayload } from "@shared/models/payload/report-adt-admit-statistics-report.payload";
import { ReportAdtANReportPayload } from "@shared/models/payload/report-adt-an-report.payload";
import { ReportAdtBedOccupancyReportPayload } from "@shared/models/payload/report-adt-bed-occupancy-report.payload";
import { ReportAdtReportPayload } from "@shared/models/payload/report-adt-report.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RegistrationReportHelper, REPORT_OPTIONS } from "../shared/report-helper/registration-report.helper";
import { ReportsLanguageService } from "../shared/services/language.service";

@Component({
	selector: "app-adt-report-filters",
	templateUrl: "./adt-report-filters.component.html",
	styleUrls: ["./adt-report-filters.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "report" }]
})
export class AdtReportFiltersComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("departmentSelect") _departmentSelect: SelectComponent;
	@ViewChild("stationSelect") _station: SelectComponent;
	@ViewChild("admittedDepartmentSelect") _admittedDepartmentSelect: SelectComponent;
	@ViewChild("payorPlanSelect") _payorPlanSelect: SelectComponent;

	public isLoading: boolean = false;
	public adtAnReportFiltersForm: FormGroup<IReportAdtANReportFilters> = new FormGroup(
		new ReportAdtANReportFiltersForm()
	);

	@Input({ required: true }) reportType: REPORT_OPTIONS;
	@Input({ required: true }) facilityResourceType: number;
	@Input({ required: true }) stationType: number;
	@Input({ required: true }) organizationId: string;

	public wardSelectedPageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public roomTypePageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public bedStatusRadioData = [
		{
			value: -1,
			label: "Inactive",
			checked: false
		},
		{
			value: 1,
			label: "Active",
			checked: true
		}
	];
	public isDisableAgeGroup = false;
	public selectedAdmitStatisicReportOptions: Array<AutoCompleteOption<any>> = [];
	public reportAdmitStatiscTypeFormControl: FormControl<ADMIT_STATISTIC_CONDITION_OPTIONS> = new FormControl();
	public selectedAdmitStatiscReports: ADMIT_STATISTIC_CONDITION_OPTIONS;
	public ADMIT_STATISTIC_CONDITION_OPTIONS = ADMIT_STATISTIC_CONDITION_OPTIONS;

  public isDepartmentReset: boolean = false;
  public isStationReset: boolean = false;
  public isDoctorReset: boolean = false;

	constructor(
		private _registrationReportHelper: RegistrationReportHelper,
		private _hospitalWrapperService: HospitalWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _cdr: ChangeDetectorRef,
		private _sharedWrapperService: SharedWrapperService,
		private _reportWrapperService: ReportWrapperService,
		private _masterDataService: MasterDataService,
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _corpPatientBillingCodeWrapperService: CorpPatientBillingCodeWrapperService,
		private _wardSetupWrapperService: WardSetupWrapperService,
		private _languageService: ReportsLanguageService
	) {
		super();
	}

	public readonly dateChoicesRadioData: Array<IRadio> = this._registrationReportHelper.dateChoicesRadioData;
	public readonly REPORT_OPTIONS = REPORT_OPTIONS;
	public readonly TranslationLanguageEnum = TranslationLanguageEnum;
	public readonly todayDate = getCurrentDateTime();
	public currentLanguage$ = this._translocoService.langChanges$;

	ngOnInit(): void {
		this.isLoading = false;
		this._getAllCheckBoxesTypeEnum();
		this._subscribeGenerateReportTrigger();

		this.adtAnReportFiltersForm.controls.visitOrAdmitDateType.setValue("Current Date");
		this.adtAnReportFiltersForm.controls.visitOrAdmitDateType.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			switch (res) {
				case "Current Date": {
					this.adtAnReportFiltersForm.controls.visitOrAdmitDateRange.removeValidators(Validators.required);
					this.adtAnReportFiltersForm.controls.visitOrAdmitExactDate.addValidators(Validators.required);

					break;
				}
				case "Date Range": {
					this.adtAnReportFiltersForm.controls.visitOrAdmitExactDate.removeValidators(Validators.required);
					this.adtAnReportFiltersForm.controls.visitOrAdmitDateRange.addValidators(Validators.required);
				}
			}

			this.adtAnReportFiltersForm.controls.visitOrAdmitDateRange.reset();
			this.adtAnReportFiltersForm.controls.visitOrAdmitExactDate.reset();
		});

		this._languageService.selectedLanguage$.subscribe(language => {
			this.handleLanguageChange(language);
		});

		this.setupAdmitStatisicReportSubscription();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["reportType"] && !changes["reportType"].firstChange) {
			this._resetFormToDefault();
			if (this.adtAnReportFiltersForm) {
				this.adtAnReportFiltersForm.controls["visitOrAdmitDateType"].setValue("Current Date");
				this.adtAnReportFiltersForm.controls.reportSelectedLangs.setValue("en");
			}
		}
	}

	handleLanguageChange(language: any) {
		if (!language || language.value == null) {
			return;
		}
		this.adtAnReportFiltersForm.controls.reportSelectedLangs.setValue(language.value);
	}

	public institutionApi = (pageConfig: ICommonFilters, search: string) => {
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

	public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = {
			parentMsoIdUlid: this.adtAnReportFiltersForm.controls.institutionUuid.value,
			department: search
		};
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search, title: search };

		if (!this.adtAnReportFiltersForm.value.institutionUuid) return of([]);

    this.isDepartmentReset = !this.isDepartmentReset;
		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	public stationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];

		if (!this.adtAnReportFiltersForm.value.institutionUuid || !this.adtAnReportFiltersForm.value.departmentUuids)
			return of([]);

		pageConfig.q.filters = {
			hospital: this.adtAnReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: this.adtAnReportFiltersForm.value.departmentUuids ?? [],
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

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			hospital: this.adtAnReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: this.adtAnReportFiltersForm.value.departmentUuids ?? [],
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

	public admittedInstitutionApi = (pageConfig: ICommonFilters, search: string) => {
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

	public admittedDepartmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = {
			parentMsoIdUlid: this.adtAnReportFiltersForm.controls.admittedInstitutionUuid.value,
			department: search
		};
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search, title: search };

		if (!this.adtAnReportFiltersForm.value.admittedInstitutionUuid) return of([]);

		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	public admittedDoctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			hospital: this.adtAnReportFiltersForm.value.admittedInstitutionUuid ?? undefined,
			departmentIdUlids: this.adtAnReportFiltersForm.value.admittedDepartmentUuids ?? [],
			facilityResourceType: this.facilityResourceType,
			status: true
		};

		return this._opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	public payorPlanListApi = (filter: ICommonFiltersV2) => {
		const paymentTypes: Map<PaymentTypeEnum, boolean> = new Map();

		this.adtAnReportFiltersForm.value.paymentTypes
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

	private _mapPaymentTypeEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const paymentTypeForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.paymentTypes.push(paymentTypeForm);
		}

		this._subscribePaymentTypeCheckboxesBehavior();
	}

	private _subscribePaymentTypeCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.paymentTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.paymentTypes.controls) {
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

		this.adtAnReportFiltersForm.controls.paymentTypes.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.adtAnReportFiltersForm.controls.paymentTypeAll.setValue(!isSomeUnchecked, { emitEvent: false });
			this.adtAnReportFiltersForm.controls.payorPlan.setValue(null);
			this.adtAnReportFiltersForm.controls.payorPlanName.setValue(null);

			setTimeout(() => {
				this._payorPlanSelect?.loadDataFromServerV2();
			}, 0);
		});
	}

	private _mapBillingStatusEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const billingStatusForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.billingStatuses.push(billingStatusForm);
		}

		this._subscribeBillingStatusCheckboxesBehavior();
	}

	private _subscribeBillingStatusCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.billingStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.billingStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}
		});

		this.adtAnReportFiltersForm.controls.billingStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.adtAnReportFiltersForm.controls.billingStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _mapBedOccupancyEnumToForm(datas: Array<AutoCompleteOption<any>>): void {
		for (const enumData of datas) {
			const occupancyTypeForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.occupancyStatuses.push(occupancyTypeForm);
		}

		this._subscribeBedOccupancyCheckboxesBehavior();
	}

	private _subscribeBedOccupancyCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.occupancyStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.occupancyStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}

			this.adtAnReportFiltersForm.controls.occupancyStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
				const isSomeUnchecked = res.some(element => !element.checked);

				this.adtAnReportFiltersForm.controls.occupancyStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
			});
		});
	}

	private _mapAdmitStatusEnumToForm(datas: Array<AutoCompleteOption<any>>): void {
		for (const enumData of datas) {
			const admitStatusTypeForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.admitRequestStatuses.push(admitStatusTypeForm);
		}

		this._subscribeWardStausCheckboxesBehavior();
	}

	private _subscribeWardStausCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.wardsStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.admitRequestStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}

			this.adtAnReportFiltersForm.controls.admitRequestStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
				const isSomeUnchecked = res.some(element => !element.checked);

				this.adtAnReportFiltersForm.controls.wardsStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
			});
		});
	}

	private _mapAdmissionTypeEnumToForm(datas: Array<AutoCompleteOption<any>>): void {
		for (const enumData of datas) {
			const admitStatusTypeForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.admissionTypeStatuses.push(admitStatusTypeForm);
		}

		this._subscribeAdmissionTypeCheckboxesBehavior();
	}

	private _subscribeAdmissionTypeCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.admissionTypeStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.admissionTypeStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}

			this.adtAnReportFiltersForm.controls.admissionTypeStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
				const isSomeUnchecked = res.some(element => !element.checked);

				this.adtAnReportFiltersForm.controls.admissionTypeStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
			});
		});
	}

	private _mapBedStatusToForm(): void {
		const bedStatusEnum: Array<AutoCompleteOption<any>> = [
			{ id: 1, data: "bed_status", value: "Active" },
			{ id: -1, data: "bed_status", value: "Inactive" }
		];
		for (const status of bedStatusEnum) {
			const bedStatusForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(status)
			);

			this.adtAnReportFiltersForm.controls.bedStatuses.push(bedStatusForm);
		}

		this._subscribeBedStatusCheckboxesBehavior();
	}

	private _subscribeBedStatusCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.bedStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.adtAnReportFiltersForm.controls.bedStatuses.controls) {
				formGroup.patchValue(
					{
						checked: res
					},
					{ emitEvent: false }
				);
			}

			this.adtAnReportFiltersForm.controls.bedStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
				const isSomeUnchecked = res.some(element => !element.checked);

				this.adtAnReportFiltersForm.controls.bedStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
			});
		});
	}

	private _listenAgeGroupCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.ageGroupAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.isDisableAgeGroup = !!res;
		});
	}

	private _subscribePatientTypeCheckboxesBehavior(): void {
		this.adtAnReportFiltersForm.controls.patientTypeAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.adtAnReportFiltersForm.controls.patientTypeNew.patchValue(res);
			this.adtAnReportFiltersForm.controls.patientTypeOld.patchValue(res);
		});

		this.adtAnReportFiltersForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = !(res.patientTypeNew && res.patientTypeOld);

			this.adtAnReportFiltersForm.controls.patientTypeAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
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
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.BED_OCCUPANCY }),
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ADMISSION_STATUS }),
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ADMISSION_TYPE })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe(
				([
					resGender,
					resVisitStatus,
					resPaymentType,
					resBillingStatus,
					resPriorityType,
					resOccupancy,
					resAdmitStatus,
					resAdmissionType
				]) => {
					this._mapPaymentTypeEnumToForm(resPaymentType.items);
					this._mapBillingStatusEnumToForm(resBillingStatus.items);
					this._mapBedOccupancyEnumToForm(resOccupancy);
					this._mapBedStatusToForm();
					this._mapAdmitStatusEnumToForm(resAdmitStatus);
					this._mapAdmissionTypeEnumToForm(resAdmissionType);
					this._mapGenderTypeEnumToForm(resGender.items);

					this._subscribePatientTypeCheckboxesBehavior();
					this._listenAgeGroupCheckboxesBehavior();
				}
			);
	}

	private _mapGenderTypeEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const genderTypeForm: FormGroup<IMasterDataEnumType> = new FormGroup(
				MasterDataEnumTypeForm.mapFromViewModel(enumData)
			);

			this.adtAnReportFiltersForm.controls.genderTypes.push(genderTypeForm);
		}
	}

	public departmentSelectionChanges(datas: Array<AutoCompleteOption<IDepartment>>): void {
		this.adtAnReportFiltersForm.controls.stationUuids.reset();

		this.reportType === REPORT_OPTIONS.AN_REPORT ? this._station.loadDataFromServer() : "";
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
	}

	public stationSelectionChanges(datas: Array<AutoCompleteOption<INurseStation>>) {}

	public institutionSelectionChanges(data: AutoCompleteOption<IHospital>) {
		this.adtAnReportFiltersForm.controls.departmentUuids.reset();
		this.adtAnReportFiltersForm.controls.stationUuids.reset();

		this._departmentSelect.loadDataFromServer();
		this.reportType === REPORT_OPTIONS.AN_REPORT ? this._station.loadDataFromServer() : "";

    this.isDepartmentReset = !this.isDepartmentReset;
	}

	public admittedDepartmentSelectionChanges(datas: Array<AutoCompleteOption<INurseStation>>) {}

	public admittedInstitutionSelectionChanges(data: AutoCompleteOption<IHospital>) {
		this.adtAnReportFiltersForm.controls.admittedDepartmentUuids.reset();

		this._admittedDepartmentSelect.loadDataFromServer();
	}

	public wardListApi = (pageConfig: IWardFilters | any) => {
		return this._wardSetupWrapperService.getAllWardForAutoComplete(pageConfig).pipe();
	};

	public wardSelectionChanges(data: Array<AutoCompleteOption<IWardSetupWard>>) {}

	public roomTypeListApi = (pageConfig: IWardFilters | any) => {
		return this._sharedWrapperService.getRoomType(pageConfig).pipe();
	};

	public roomTypeSelectionChanges(data: Array<AutoCompleteOption<IWardSetupWard>>) {}

	private _subscribeGenerateReportTrigger(): void {
		this._registrationReportHelper.generateReportTrigger$
			.pipe(
				this.pickUntil(),
				switchMap(res => {
					if (this.adtAnReportFiltersForm.invalid && res != REPORT_OPTIONS.BED_OCCUPANCY_REPORT) {
						this.adtAnReportFiltersForm.markAllAsTouched();
						this._cdr.markForCheck();
						this._utilityService.scrollToError();

						const errMsg =
							res === REPORT_OPTIONS.AN_REPORT
								? this._translocoService.translate("admit_date_is_required", {}, "report")
								: this._translocoService.translate("visit_date_is_required", {}, "report");
						this._utilityService.displayErrorSnackbarWithMessage(errMsg);

						return EMPTY;
					}

					if (
						res === REPORT_OPTIONS.ADMIT_STATISTICS_REPORT &&
						!this.adtAnReportFiltersForm.controls.ageGroupAll.value &&
						((this.adtAnReportFiltersForm.controls.ageGroupFrom.value &&
							!this.adtAnReportFiltersForm.controls.ageGroupTo.value) ||
							(!this.adtAnReportFiltersForm.controls.ageGroupFrom.value &&
								this.adtAnReportFiltersForm.controls.ageGroupTo.value))
					) {
						const errorRequiredMessage = this._translocoService.translate("age_group_invalid", {}, "report");
						this._utilityService.displayErrorSnackbarWithMessage(errorRequiredMessage);

						return EMPTY;
					}

					return of(res);
				}),
				tap(() => {
					this._registrationReportHelper.setIsGenerating(true);
				}),
				switchMap(res => {
					let obs$: Observable<string> = EMPTY;

					switch (res) {
						case REPORT_OPTIONS.AN_REPORT: {
							obs$ = this._reportWrapperService.generateANReport(
								ReportAdtANReportPayload.mapFromFormModel(this.adtAnReportFiltersForm.value)
							);
							break;
						}
						case REPORT_OPTIONS.BED_OCCUPANCY_REPORT: {
							obs$ = this._reportWrapperService.generateBedOccupancyReport(
								ReportAdtBedOccupancyReportPayload.mapFromFormModel(this.adtAnReportFiltersForm.value)
							);
							break;
						}
						case REPORT_OPTIONS.ADMIT_STATISTICS_REPORT: {
							const payloadTypeMap: any = {
								[ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT]: "department",
								[ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_PAYOR_PLAN]: "department-payer-plan",
								[ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_WARD]: "department-ward",
								[ADMIT_STATISTIC_CONDITION_OPTIONS.DOCTOR_AND_WARD]: "doctor-ward",
								// TODO:: AWITING APIs
								[ADMIT_STATISTIC_CONDITION_OPTIONS.DISCHARGE_TYPE]: "discharge-type",
								[ADMIT_STATISTIC_CONDITION_OPTIONS.PATIENT_STATUS_ON_DISCHARGE]: "patientstatus-discharge",
								[ADMIT_STATISTIC_CONDITION_OPTIONS.WARD_WITH_LOS]: "ward-los"
							};

							const payloadType = payloadTypeMap[this.selectedAdmitStatiscReports as ADMIT_STATISTIC_CONDITION_OPTIONS];

							if (payloadType) {
								obs$ = this._reportWrapperService.generateAdmitStatisticsBaseOnTypeReport(
									ReportAdtAdmitStatisticsReportPayload.mapFromFormModel(
										this.adtAnReportFiltersForm.value,
										payloadType
									),
									payloadType
								);
							} else {
								this._utilityService.displayErrorSnackbarWithMessage("Invalid admit statistics condition selected");
							}
							break;
						}
						case REPORT_OPTIONS.ADT_REPORT: {
							obs$ = this._reportWrapperService.generateADTReport(
								ReportAdtReportPayload.mapFromFormModel(this.adtAnReportFiltersForm.value)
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

	public billingCodeApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "english_name,local_name";

		return this._corpPatientBillingCodeWrapperService.getatientBillingItemAutocomplete(filter).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	public billingCodeChanges(data: AutoCompleteOption<ICorpPatientBillingCode>): void {
		this.adtAnReportFiltersForm.controls.patientBillingCode.setValue(data.data?.code_id);
	}

	public payorPlanChanges(data: AutoCompleteOption<any>): void {
		this.adtAnReportFiltersForm.controls.payorPlanName.setValue(data.value as string);
	}

	public patientStatusOnDischargeApi = (filter: ICommonFilters, search: string) => {
		return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_DISCHARGE_STATUS }).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	public dischargeTypeApi = (filter: ICommonFilters, search: string) => {
		return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.DISCHARGE_TYPE }).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	private _resetFormToDefault(): void {
		this.adtAnReportFiltersForm.controls.visitOrAdmitDateType.setValue("Current Date");
		this.adtAnReportFiltersForm.controls.visitOrAdmitStartTime.reset();
		this.adtAnReportFiltersForm.controls.visitOrAdmitEndTime.reset();
		this.adtAnReportFiltersForm.controls.institutionUuid.reset();
		this.adtAnReportFiltersForm.controls.departmentUuids.reset();
		this.adtAnReportFiltersForm.controls.stationUuids.reset();
		this.adtAnReportFiltersForm.controls.doctorUuid.reset();
		this.adtAnReportFiltersForm.controls.wardIds.reset();

		this.adtAnReportFiltersForm.controls.patientBilling.reset();
		this.adtAnReportFiltersForm.controls.wardsStatusAll.reset();
		this.adtAnReportFiltersForm.controls.billingStatusAll.reset();
		this.adtAnReportFiltersForm.controls.payorPlan.reset();

		this.adtAnReportFiltersForm.controls.paymentTypeAll.reset();
		this.adtAnReportFiltersForm.controls.patientTypeAll.reset();
		this.adtAnReportFiltersForm.controls.reportSelectedLangs.reset();

		this.adtAnReportFiltersForm.controls.bedStatusAll.reset();
		this.adtAnReportFiltersForm.controls.occupancyStatusAll.reset();
		this.adtAnReportFiltersForm.controls.ageGroupAll.reset();
	}

	setupAdmitStatisicReportSubscription() {
		this.selectedAdmitStatisicReportOptions = [
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT,
				value: "Department",
				displayValue$: this._translocoService.selectTranslate("department", {}, "report"),
				data: "Department"
			},
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_PAYOR_PLAN,
				value: "Department & Payor Plan",
				displayValue$: this._translocoService.selectTranslate("department_payor_plan", {}, "report"),
				data: "Department And Payer Plan"
			},
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT_AND_WARD,
				value: "Department & Ward",
				displayValue$: this._translocoService.selectTranslate("department_ward", {}, "report"),
				data: "Department And Ward"
			},
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.DOCTOR_AND_WARD,
				value: "Doctor & Ward",
				displayValue$: this._translocoService.selectTranslate("doctor_ward", {}, "report"),
				data: "Doctor And Ward"
			},
			// {
			// 	id: ADMIT_STATISTIC_CONDITION_OPTIONS.EMPLOYEE_DEPARTMENT,
			// 	value: "Employee Department",
			// 	displayValue$: this._translocoService.selectTranslate("employee_department", {}, "report"),
			// 	data: "Employee Department"
			// },
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.DISCHARGE_TYPE,
				value: "Discharge Type",
				displayValue$: this._translocoService.selectTranslate("discharge_type", {}, "report"),
				data: "Discharge Type"
			},
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.PATIENT_STATUS_ON_DISCHARGE,
				value: "Patient Status on Discharge",
				displayValue$: this._translocoService.selectTranslate("patient_status_on_discharge", {}, "report"),
				data: "Patient Status on Discharge"
			},
			{
				id: ADMIT_STATISTIC_CONDITION_OPTIONS.WARD_WITH_LOS,
				value: "Ward with LOS",
				displayValue$: this._translocoService.selectTranslate("ward_with_los", {}, "report"),
				data: "Ward with LOS"
			}
		];
		this.reportAdmitStatiscTypeFormControl.setValue(this.selectedAdmitStatisicReportOptions.at(0)?.id);
		// TODO:: set report type once APIs complete
		// this.adtAnReportFiltersForm.controls.report_type.setValue(this.selectedAdmitStatisicReportOptions[0].data);

		this.reportAdmitStatiscTypeFormControl.valueChanges.subscribe(value => {
			this.selectedAdmitStatiscReports = value;
			//	const selectedOption = this.selectedAdmitStatiscReports.find(option => option.id === value);
			//if (selectedOption) {
			//	this.adtAnReportFiltersForm.controls.report_type.setValue(selectedOption.data);

			//	this._resetFormToDefault();
			//	}
		});
	}
}

export enum ADMIT_STATISTIC_CONDITION_OPTIONS {
	DEPARTMENT = "Department",
	DEPARTMENT_AND_PAYOR_PLAN = "Department & Payor Plan",
	DEPARTMENT_AND_WARD = "Department & Ward",
	DOCTOR_AND_WARD = "Doctor & Ward",
	// EMPLOYEE_DEPARTMENT = "Employee Department",
	DISCHARGE_TYPE = "Discharge Type",
	PATIENT_STATUS_ON_DISCHARGE = "Patient Status on Discharge",
	WARD_WITH_LOS = "Ward with LOS"
}
