import { catchError, EMPTY, finalize, Observable, of, switchMap, tap } from "rxjs";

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
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { getCurrentDateTime } from "@shared/functions";
import {
	IMasterDataEnumTypeV2,
	IReportAppointmentReportFilters,
	MasterDataEnumTypeFormV2,
	ReportAppointmentReportFiltersForm
} from "@shared/models/forms/report-appointment-report-filters.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import {
	ReportAppointmentPreOrderPayload,
	ReportAppointmentReportPayload,
	ReportAppointmentStatisticReportPayload
} from "@shared/models/payload/report-appointment-report.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RegistrationReportHelper, REPORT_OPTIONS } from "../shared/report-helper/registration-report.helper";
import { ReportsLanguageService } from "../shared/services/language.service";

@Component({
	selector: "app-appointment-report-filters",
	templateUrl: "./appointment-report-filters.component.html",
	styleUrls: ["./appointment-report-filters.component.scss"],
})
export class AppointmentReportFiltersComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("departmentSelect") private _departmentSelect: SelectComponent;
	@ViewChild("stationSelect") private _station: SelectComponent;

	@Input({ required: true }) reportType: REPORT_OPTIONS;
	@Input({ required: true }) facilityResourceType: number;
	@Input({ required: true }) stationType: number;
	@Input({ required: true }) organizationId: string;

	public isLoading: boolean = false;
	public appointmentStatuses: Array<AutoCompleteOption<string>> = [];
	public itemTypeStatuses: Array<AutoCompleteOption<string>> = [];
	public appointmentReportFiltersForm: FormGroup<IReportAppointmentReportFilters> = new FormGroup(
		new ReportAppointmentReportFiltersForm()
	);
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
			parentMsoIdUlid: this.appointmentReportFiltersForm.controls.institutionUuid.value,
			department: search
		};
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search, title: search };

		if (!this.appointmentReportFiltersForm.value.institutionUuid) return of([]);

    this.isDepartmentReset = !this.isDepartmentReset;
		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	public stationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];

		if (
			!this.appointmentReportFiltersForm.value.institutionUuid ||
			!this.appointmentReportFiltersForm.value.departmentUuids
		)
			return of([]);

		pageConfig.q.filters = {
			hospital: this.appointmentReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: this.appointmentReportFiltersForm.value.departmentUuids ?? [],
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

	public readonly dateChoicesRadioData: Array<IRadio> = this._registrationReportHelper.dateChoicesRadioData;
	public readonly REPORT_OPTIONS = REPORT_OPTIONS;
	public todayDate = getCurrentDateTime();

	public selectedAppointmentReportOptions: Array<AutoCompleteOption<any>> = [];
	public reportAppointmentTypeFormControl: FormControl<APPOINTMENT_STATISTIC_CONDITION_OPTIONS> = new FormControl();
	public selectedAppointmentReports: APPOINTMENT_STATISTIC_CONDITION_OPTIONS;
	public APPOINTMENT_STATISTIC_CONDITION_OPTIONS = APPOINTMENT_STATISTIC_CONDITION_OPTIONS;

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
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _languageService: ReportsLanguageService
	) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {
		this._getAppointmentStatusEnum();
		this._mapItemTypeEnumToForm();
		this._subscribeGenerateReportTrigger();

		this.appointmentReportFiltersForm.controls.appointmentDateType.setValue("Current Date");
		this.appointmentReportFiltersForm.controls.visitDateType.setValue("Current Date");
		this.appointmentReportFiltersForm.controls.appointmentDateType.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				switch (res) {
					case "Current Date": {
						this.appointmentReportFiltersForm.controls.appointmentDateRange.removeValidators(Validators.required);
						this.appointmentReportFiltersForm.controls.appointmentExactDate.addValidators(Validators.required);

						break;
					}
					case "Date Range": {
						this.appointmentReportFiltersForm.controls.appointmentExactDate.removeValidators(Validators.required);
						this.appointmentReportFiltersForm.controls.appointmentDateRange.addValidators(Validators.required);
					}
				}

				this.appointmentReportFiltersForm.controls.appointmentDateRange.reset();
				this.appointmentReportFiltersForm.controls.appointmentExactDate.reset();
			});

		this.appointmentReportFiltersForm.controls.reportSelectedLangs.setValue("en");
		this._languageService.selectedLanguage$.subscribe(language => {
			this.handleLanguageChange(language);
		});

		this.setupAppointmentReportSubscription();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["reportType"] && !changes["reportType"].firstChange) {
			this._resetFormToDefault();
			if (this.appointmentReportFiltersForm) {
				this.appointmentReportFiltersForm.controls["appointmentDateType"].setValue("Current Date");
				this.appointmentReportFiltersForm.controls.reportSelectedLangs.setValue("en");
			}
		}
	}

	handleLanguageChange(language: any) {
		if (!language || language.value == null) {
			return;
		}
		this.appointmentReportFiltersForm.controls.reportSelectedLangs.setValue(language.value);
	}

	public institutionSelectionChanges(data: AutoCompleteOption<IHospital>, dependency?: boolean) {
		this.appointmentReportFiltersForm.controls.departmentUuids.reset();
		this.appointmentReportFiltersForm.controls.stationUuids.reset();
		if (dependency) {
			this._departmentSelect ? this._departmentSelect.loadDataFromServer() : "";
			this._station ? this._station.loadDataFromServer() : "";
		}

    this.isDepartmentReset = !this.isDepartmentReset;
	}

	public departmentSelectionChanges(datas: Array<AutoCompleteOption<IDepartment>>): void {
		this.appointmentReportFiltersForm.controls.stationUuids.reset();

    this._station ? this._station.loadDataFromServer() : "";
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
	}

	public stationSelectionChanges(datas: Array<AutoCompleteOption<INurseStation>>) {}

	private _getAppointmentStatusEnum(): void {
		this.isLoading = true;

		this._sharedWrapperService
			.getEnumTypeComboFilter({ enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe(res => {
				this._mapAppointmentStatusEnumToForm(res);
			});
	}

	private _mapAppointmentStatusEnumToForm(datas: Array<AutoCompleteOption<string>>): void {
		for (const enumData of datas) {
			const appointmentStatusForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData)
			);

			this.appointmentReportFiltersForm.controls.appointmentStatuses.push(appointmentStatusForm);
			this.appointmentStatuses.push(enumData);
		}

		this._subscribeAppointmentStatusCheckboxesBehavior();
	}

	private _subscribeAppointmentStatusCheckboxesBehavior(): void {
		this.appointmentReportFiltersForm.controls.appointmentStatusAll.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				for (const formGroup of this.appointmentReportFiltersForm.controls.appointmentStatuses.controls) {
					formGroup.patchValue({
						checked: res
					});
				}
			});

		this.appointmentReportFiltersForm.controls.appointmentStatuses.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				const isSomeUnchecked = res.some(element => !element.checked);

				this.appointmentReportFiltersForm.controls.appointmentStatusAll.setValue(!isSomeUnchecked, {
					emitEvent: false
				});
			});
	}

	private _mapItemTypeEnumToForm(): void {
		const itemTypeStatusEnum: Array<AutoCompleteOption<any>> = [
			{ id: "medication", value: "Medication", data: "item-type-status" },
			{ id: "radiology", value: "Radiology", data: "item-type-status" },
			{ id: "lab", value: "Lab", data: "item-type-status" },
			{ id: "nutrition", value: "Nutrition", data: "item-type-status" },
			{ id: "procedure_service", value: "Procedure & Service", data: "item-type-status" },
			{ id: "supply", value: "Supply", data: "item-type-status" }
		];
		for (const status of itemTypeStatusEnum) {
			const itemTypeStatusForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(status)
			);

			this.appointmentReportFiltersForm.controls.itemTypeStatuses.push(itemTypeStatusForm);
			this.itemTypeStatuses.push(status);
		}

		this._subscribeItemTypeCheckboxesBehavior();
	}

	private _subscribeItemTypeCheckboxesBehavior(): void {
		this.appointmentReportFiltersForm.controls.itemTypeStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.appointmentReportFiltersForm.controls.itemTypeStatuses.controls) {
				formGroup.patchValue({
					checked: res
				});
			}
		});

		this.appointmentReportFiltersForm.controls.itemTypeStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.appointmentReportFiltersForm.controls.itemTypeStatusAll.setValue(!isSomeUnchecked, {
				emitEvent: false
			});
		});
	}

	private _subscribeGenerateReportTrigger(): void {
		this._registrationReportHelper.generateReportTrigger$
			.pipe(
				this.pickUntil(),
				switchMap(res => {
					if (this.appointmentReportFiltersForm.invalid) {
						this.appointmentReportFiltersForm.markAllAsTouched();
						this._cdr.markForCheck();
						this._utilityService.scrollToError();

						const errorRequiredMessage = this._translocoService.translate("appointment_date_is_required", {}, "report");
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
						case REPORT_OPTIONS.APPOINTMENT_REPORT: {
							obs$ = this._reportWrapperService.generateAppointmentReport(
								ReportAppointmentReportPayload.mapFromFormModel(this.appointmentReportFiltersForm.value)
							);

							break;
						}
						case REPORT_OPTIONS.APPOINTMENT_STATISTICS: {
							obs$ = this._reportWrapperService.generateAppointmentStatisticReport(
								ReportAppointmentStatisticReportPayload.mapFromFormModel(this.appointmentReportFiltersForm.value)
							);
							break;
						}
						case REPORT_OPTIONS.PRE_ORDER_REPORT: {
							obs$ = this._reportWrapperService.generatePreOrderReport(
								ReportAppointmentPreOrderPayload.mapFromFormModel(this.appointmentReportFiltersForm.value)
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
		this.appointmentReportFiltersForm.controls.appointmentDateType.setValue("Current Date");
		this.appointmentReportFiltersForm.controls.visitDateType.setValue("Current Date");
		this.appointmentReportFiltersForm.controls.visitExactDate.reset();
		this.appointmentReportFiltersForm.controls.visitDateRange.reset();
		this.appointmentReportFiltersForm.controls.institutionUuid.reset();
		this.appointmentReportFiltersForm.controls.departmentUuids.reset();
		this.appointmentReportFiltersForm.controls.stationUuids.reset();
		this.appointmentReportFiltersForm.controls.doctorUuid.reset();
		this.appointmentReportFiltersForm.controls.appointmentStatusAll.reset();
		this.appointmentReportFiltersForm.controls.reportSelectedLangs.reset();
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			hospital: this.appointmentReportFiltersForm.value.institutionUuid ?? undefined,
			departmentIdUlids: this.appointmentReportFiltersForm.value.departmentUuids ?? [],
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

	setupAppointmentReportSubscription() {
		this.selectedAppointmentReportOptions = [
			{
				id: APPOINTMENT_STATISTIC_CONDITION_OPTIONS.DEPARTMENT,
				value: "Department",
				displayValue$: this._translocoService.selectTranslate("department", {}, "report"),
				data: "Department"
			},
			{
				id: APPOINTMENT_STATISTIC_CONDITION_OPTIONS.DOCTOR,
				value: "Doctor",
				displayValue$: this._translocoService.selectTranslate("doctor", {}, "report"),
				data: "Doctor"
			},
			{
				id: APPOINTMENT_STATISTIC_CONDITION_OPTIONS.STATION,
				value: "Station",
				displayValue$: this._translocoService.selectTranslate("station", {}, "report"),
				data: "Station"
			}
		];
		this.reportAppointmentTypeFormControl.setValue(this.selectedAppointmentReportOptions.at(0)?.id);
		this.appointmentReportFiltersForm.controls.report_type.setValue(this.selectedAppointmentReportOptions[0].data);

		this.reportAppointmentTypeFormControl.valueChanges.subscribe(value => {
			this.selectedAppointmentReports = value;
			const selectedOption = this.selectedAppointmentReportOptions.find(option => option.id === value);
			if (selectedOption) {
				this.appointmentReportFiltersForm.controls.report_type.setValue(selectedOption.data);

				this._resetFormToDefault();
			}
		});
	}
}

export enum APPOINTMENT_STATISTIC_CONDITION_OPTIONS {
	DEPARTMENT = "Department",
	DOCTOR = "Doctor",
	STATION = "Station"
}
