import { catchError, EMPTY, finalize, Observable, of, Subscription, switchMap, tap } from "rxjs";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	SimpleChanges
} from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getCurrentDateTime } from "@shared/functions";
import {
	IReportRegistrationReportFilters,
	IRequestStatus,
	ReportRegistrationReportFiltersForm,
	RequestStatusForm
} from "@shared/models/forms/report-registration-report-filters.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ReportRegistrationAllRegisteredPatientReportPayload } from "@shared/models/payload/report-registration-all-registered-patient-report.payload";
import { ReportRegistrationMedicalReportPayload } from "@shared/models/payload/report-registration-medical-report.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { RegistrationReportHelper, REPORT_OPTIONS } from "../shared/report-helper/registration-report.helper";
import { ReportsLanguageService } from "../shared/services/language.service";

@Component({
	selector: "app-registration-report-filters",
	templateUrl: "./registration-report-filters.component.html",
	styleUrls: ["./registration-report-filters.component.scss"],
})
export class RegistrationReportFiltersComponent extends BaseComponent implements OnInit, OnChanges, OnDestroy {
	@Input({ required: true }) reportType: REPORT_OPTIONS;

	protected registrationReportFiltersForm: FormGroup<IReportRegistrationReportFilters> = new FormGroup(
		new ReportRegistrationReportFiltersForm()
	);
	protected isLoading: boolean = false;
	protected medicalRecordDocReqStatuses: Array<IMasterData> = [];
	protected currentLanguage$ = this._translocoService.langChanges$;

	protected readonly dateChoicesRadioData: Array<IRadio> = this._registrationReportHelper.dateChoicesRadioData;
	protected readonly REPORT_OPTIONS = REPORT_OPTIONS;
	protected readonly todayDate = getCurrentDateTime();
	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	languageSubscription: Subscription;
	constructor(
		private _registrationReportHelper: RegistrationReportHelper,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _masterDataService: MasterDataService,
		private _reportWrapperService: ReportWrapperService,
		private _languageService: ReportsLanguageService
	) {
		super();
	}
	ngOnInit(): void {
		this._getMedicalRecordDocReqStatusEnum();
		this._subscribeGenerateReportTrigger();

		this.registrationReportFiltersForm.controls.dateType.setValue("Current Date");

		this.registrationReportFiltersForm.controls.dateType.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			switch (res) {
				case "Current Date": {
					this.registrationReportFiltersForm.controls.requestedDateRange.removeValidators(Validators.required);
					this.registrationReportFiltersForm.controls.requestedExactDate.addValidators(Validators.required);

					break;
				}
				case "Date Range": {
					this.registrationReportFiltersForm.controls.requestedExactDate.removeValidators(Validators.required);
					this.registrationReportFiltersForm.controls.requestedDateRange.addValidators(Validators.required);
				}
			}

			this.registrationReportFiltersForm.controls.requestedDateRange.reset();
			this.registrationReportFiltersForm.controls.requestedExactDate.reset();
		});

		this.registrationReportFiltersForm.controls.reportSelectedLangs.setValue("en");
		this.languageSubscription = this._languageService.selectedLanguage$.subscribe(language => {
			this.handleLanguageChange(language);
			this._cdr.markForCheck();
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["reportType"] && !changes["reportType"].firstChange) {
			this._resetFormToDefault();
			if (this.registrationReportFiltersForm) {
				this.registrationReportFiltersForm.controls["dateType"].setValue("Current Date");
				this.registrationReportFiltersForm.controls.reportSelectedLangs.setValue("en");
			}
		}
	}

	handleLanguageChange(language: any) {
		if (!language || language.value == null) {
			return;
		}
		this.registrationReportFiltersForm.controls.reportSelectedLangs.setValue(language.value);
	}

	override ngOnDestroy() {
    this.unsubscribe$.next();
		this.unsubscribe$.complete();
		if (this.languageSubscription) {
			this.languageSubscription.unsubscribe();
		}
	}

	private _getMedicalRecordDocReqStatusEnum(): void {
		this.isLoading = true;

		this._masterDataService
			.getMasterTypes(MasterDataEnum.MEDICAL_RECORD_DOC_REQ_STATUS)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe(res => {
				this._mapMedicalRecordDocReqStatusEnumToForm(res.items);
			});
	}

	private _mapMedicalRecordDocReqStatusEnumToForm(datas: Array<IMasterData>): void {
		for (const enumData of datas) {
			const requestStatusForm: FormGroup<IRequestStatus> = new FormGroup(RequestStatusForm.mapFromViewModel(enumData));

			this.registrationReportFiltersForm.controls.requestStatuses.push(requestStatusForm);
			this.medicalRecordDocReqStatuses.push(enumData);
		}

		this._subscribeMedicalRecordDocReqStatusCheckboxesBehavior();
	}

	private _subscribeMedicalRecordDocReqStatusCheckboxesBehavior(): void {
		this.registrationReportFiltersForm.controls.requestStatusAll.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			for (const formGroup of this.registrationReportFiltersForm.controls.requestStatuses.controls) {
				formGroup.patchValue({
					checked: res
				});
			}
		});

		this.registrationReportFiltersForm.controls.requestStatuses.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			const isSomeUnchecked = res.some(element => !element.checked);

			this.registrationReportFiltersForm.controls.requestStatusAll.setValue(!isSomeUnchecked, { emitEvent: false });
		});
	}

	private _subscribeGenerateReportTrigger(): void {
		this._registrationReportHelper.generateReportTrigger$
			.pipe(
				this.pickUntil(),
				switchMap(res => {
					if (this.registrationReportFiltersForm.invalid) {
						this.registrationReportFiltersForm.markAllAsTouched();
						this._cdr.markForCheck();
						this._utilityService.scrollToError();

						const errorRequiredMessage = this._translocoService.translate(
							"registration_date_is_required",
							{},
							"report"
						);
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
						case REPORT_OPTIONS.ALL_REGISTERED_PATIENT_REPORT: {
							obs$ = this._reportWrapperService.generateRegistrationAllRegisteredPatientReport(
								ReportRegistrationAllRegisteredPatientReportPayload.mapFromFormModel(
									this.registrationReportFiltersForm.value
								)
							);

							break;
						}
						case REPORT_OPTIONS.MEDICAL_RECORD_BORROW_AND_RETURN_REPORT: {
							obs$ = this._reportWrapperService.generateRegistrationMedicalRecordReport(
								ReportRegistrationMedicalReportPayload.mapFromFormModel(this.registrationReportFiltersForm.value)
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
		this.registrationReportFiltersForm.controls.dateType.setValue("Current Date");

		this.registrationReportFiltersForm.controls.requestedExactDate.reset();
		this.registrationReportFiltersForm.controls.requestedDateRange.reset();
		this.registrationReportFiltersForm.controls.lastVisitDate.reset();
		this.registrationReportFiltersForm.controls.approvedDate.reset();
		this.registrationReportFiltersForm.controls.returnDate.reset();

		this.registrationReportFiltersForm.controls.reportSelectedLangs.reset();
		this.registrationReportFiltersForm.controls.requestStatusAll.reset();
	}
}
