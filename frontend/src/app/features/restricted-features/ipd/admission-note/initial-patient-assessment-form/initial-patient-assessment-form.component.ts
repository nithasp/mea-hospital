import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import {
	convertDateFormatToStringFormat,
	getCurrentDateTime,
	getDefaultErrorHandlerConfig,
	parseDate
} from "@shared/functions";
import {
	IIpdAdmissionNoteInitialPatientAssessmentForm,
	IpdAdmissionNoteInitialPatientAssessmentForm
} from "@shared/models/forms/ipd-admission-note-initial-patient-assessment.form";
import { InitialPatientAssessmentFormHelper } from "./shared/helpers/initial-patient-assessment-form.helper";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { Observable, filter, finalize, forkJoin, map, switchMap } from "rxjs";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IpdAdmissionNoteInitialPatientAssessmentFormPayload } from "@shared/models/payload/ipd-admission-note-initial-patient-assessment-form.payload";
import { TranslocoService } from "@jsverse/transloco";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MatDialog } from "@angular/material/dialog";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import {
	BreathingTypeEnum,
	ConfirmationTypeEnum,
	ConsciousnessOtherTypeEnum,
	DeliveredByTypeEnum,
	FamilyTypeTypeEnum,
	HeartRateTypeEnum,
	IsAllergyTypeEnum,
	NormalStatusTypeEnum,
	PresentTypeEnum,
	ReceiveTreatmentByTypeEnum,
	ThePersonWhoProvidesInformationTypeEnum,
	UrineCharacteristicTypeEnum
} from "@shared/enums/ipd-admission-note-types.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { AdmissionNoteConfirmationEnum } from "@shared/enums/admission-note-confirmation-enum.enum";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-initial-patient-assessment-form",
	templateUrl: "./initial-patient-assessment-form.component.html",
	styleUrls: ["./initial-patient-assessment-form.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class InitialPatientAssessmentFormComponent extends BaseComponent implements AfterViewInit {
	@Input({ required: true }) organizationId: string;

	protected initialPatientAssessmentForm: FormGroup<IIpdAdmissionNoteInitialPatientAssessmentForm> = new FormGroup(
		new IpdAdmissionNoteInitialPatientAssessmentForm()
	);
	protected primaryDiagnosisParentFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	protected primaryDiagnosisChildFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	protected diagnosisParentApi = (filter: ICommonFiltersV2) => {
		return this._sharedWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};
	protected diagnosisChildApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this._sharedWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};
	protected isFiltersLoading = false;
	// protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
	// 	pageConfig.q.selectedIdOnTop = this._ipdRequestStateService.currentIPDAdmission?.doctor_uuid
	// 		? [this._ipdRequestStateService.currentIPDAdmission?.doctor_uuid]
	// 		: undefined;

	// 	pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
	// 	pageConfig.q.filters = {
	// 		department: this._ipdRequestStateService.currentIPDAdmission?.department_uuid
	// 	};

	// 	return this._opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe(
	// 		finalize(() => {
	// 			this._cdr.markForCheck();
	// 		})
	// 	);
	// };
	protected stationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this._ipdRequestStateService.currentIPDAdmission?.station_uuid
			? [this._ipdRequestStateService.currentIPDAdmission?.station_uuid]
			: undefined;

		pageConfig.q.filters = {
			departmentIdUlids: [this._ipdRequestStateService.currentIPDAdmission?.department_uuid ?? ""],
			facilityResourceType: this._facilityResourceType,
			stationType: this._stationType,
			status: true
		};
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected isLoading: Boolean = false;
	protected receiveTreatmentByRadioData: Array<IRadio>;
	protected deliveredByRadioData: Array<IRadio>;
	protected thePersonWhoProvidesInformationRadioData: Array<IRadio>;
	protected yesNoRadioData: Array<IRadio>;
	protected unknownYesRadioData: Array<IRadio>;
	protected familyTypeRadioData: Array<IRadio>;
	protected presentRadioData: Array<IRadio>;
	protected admissionDate: string | null;
	protected triggerPhysicalExaminationRefreshView: WritableSignal<boolean> = signal(false);

	private _facilityResourceType: number;
	private _stationType: number;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.IPD_ADMISSION_NOTE_INITIAL_PATIENT_ASSESSMENT_FORM
	);
	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly StaffTypeEnum = StaffTypeEnum;
	protected readonly isBookedBed =
		(this._ipdRequestStateService.currentIPDAdmission?.bookedBed?.bed_info?.id ?? undefined) !== undefined;
	protected readonly todayDate = getCurrentDateTime();
	protected readonly AdmissionNoteConfirmationEnum = AdmissionNoteConfirmationEnum;
	public isViewOnly: boolean = false;

	constructor(
		private _sharedWrapperService: SharedWrapperService,
		private _initialPatientAssessmentFormHelper: InitialPatientAssessmentFormHelper,
		private _cdr: ChangeDetectorRef,
		private _authenticationService: AuthenticationService,
		private _opdWrapperService: OpdWrapperService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _utilityService: UtilityService,
		private _ipdAdmissionNoteWrapperService: IpdAdmissionNoteWrapperService,
		private _translocoService: TranslocoService,
		private _formService: FormService,
		private _matDialog: MatDialog,
		private _masterDataService: MasterDataService,
		private _activatedRoute: ActivatedRoute,
	) {
		super();

		this._getFiltersCriteria();

		this._ipdRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this._getNote();
			this.admissionDate = res.admission_date ? parseDate(res.admission_date, "DD-MM-YYYY HH:mm") : this.todayDate;
		});

		this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"];
	}

	ngAfterViewInit(): void {
		this._subscribeFormBehavior();
	}

	public form(): FormGroup<IIpdAdmissionNoteInitialPatientAssessmentForm> {
		return this.initialPatientAssessmentForm;
	}

	public addUpdateForm(): void {
		if (this.initialPatientAssessmentForm.invalid) {
			this.initialPatientAssessmentForm.markAllAsTouched();
			this.triggerPhysicalExaminationRefreshView.set(!this.triggerPhysicalExaminationRefreshView());
			this._cdr.markForCheck();
			this._utilityService.scrollToError();

			return;
		}

		if (this.currentUser.medType?.label !== StaffTypeEnum.NURSE && !this.currentUser.isSuperAdmin) {
			this._utilityService.displayErrorSnackbarWithMessage(
				this._translocoService.translate("only_nurse_can_update_the_form", {}, "ipd")
			);

			return;
		}

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;
		const payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload =
			IpdAdmissionNoteInitialPatientAssessmentFormPayload.mapFromFormModel(
				this.initialPatientAssessmentForm.value,
				currentIpdAdmission!.id
			);
		let obs$: Observable<string>;
		let successMessage = this._translocoService.translate(
			"admission_note_initial_patient_assessment_form_create_successfully",
			{},
			"ipd"
		);

		if (this.initialPatientAssessmentForm.value.id) {
			obs$ = this._ipdAdmissionNoteWrapperService.updateInitialPatientAssessmentForm(
				payload,
				this.initialPatientAssessmentForm.value.id
			);
			successMessage = this._translocoService.translate(
				"admission_note_initial_patient_assessment_form_update_successfully",
				{},
				"ipd"
			);
		} else {
			obs$ = this._ipdAdmissionNoteWrapperService.addInitialPatientAssessmentForm(payload);
		}

		this.isLoading = true;

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					this._utilityService.showSnackBarCloseLabel(successMessage);
					this._getNote();
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	protected reload(): void {
		this._getNote();
	}

	protected onRecordByChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.initialPatientAssessmentForm.controls.recordByName.setValue(data?.value as string);
	}

	protected onRecordByInitialValueSet(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.initialPatientAssessmentForm.controls.recordByName.setValue(data?.value as string);

		this._formService.setInitialFormValue({
			physicalExamAndHistory: undefined,
			initialPatientAssessmentForm: this.initialPatientAssessmentForm.getRawValue()
		});
	}

	protected onPrint(): void {
		this._matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: (filters: { id: number; language: number; languageName: string }) => {
					const bedId = this._ipdRequestStateService.currentIPDAdmission?.bookedBed?.bed_info?.id!;

					return this._ipdAdmissionNoteWrapperService.printInitialPatientAssessmentForm(
						this.initialPatientAssessmentForm.value.id!,
						bedId
					);
				},
				filters: {
					id: 0
				}
			}
		});
	}

	private _getFiltersCriteria(): void {
		this.isFiltersLoading = true;
		this.isLoading = true;

		forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFiltersLoading = false;
					this._cdr.markForCheck();
				}),
				map(response => {
					return {
						facilityResourceType: response[0].items.find(
							value => value.label === FacilityResourceTypesEnum.NURSE_STATION
						)?.idInt,
						stationType: response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt
					};
				})
			)
			.subscribe({
				next: res => {
					this._facilityResourceType = res.facilityResourceType!;
					this._stationType = res.stationType!;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _getNote(): void {
		this.isLoading = true;

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;

		forkJoin([
			this._ipdAdmissionNoteWrapperService.getInitialPatientAssessments(currentIpdAdmission!.id),
			this._initialPatientAssessmentFormHelper.initialRadioValue()
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: ([response]) => {
					if (response.length) {
						const form = new FormGroup(IpdAdmissionNoteInitialPatientAssessmentForm.mapFromViewModel(response.at(-1)!));

						this.initialPatientAssessmentForm.setValue(form.getRawValue());

						this._formService.setInitialFormValue({
							physicalExamAndHistory: undefined,
							initialPatientAssessmentForm: this.initialPatientAssessmentForm.getRawValue()
						});
					}

					this.receiveTreatmentByRadioData = this._initialPatientAssessmentFormHelper.receiveTreatmentByRadioData;
					this.deliveredByRadioData = this._initialPatientAssessmentFormHelper.deliveredByRadioData;
					this.thePersonWhoProvidesInformationRadioData =
						this._initialPatientAssessmentFormHelper.thePersonWhoProvidesInformationRadioData;
					this.yesNoRadioData = this._initialPatientAssessmentFormHelper.yesNoRadioData;
					this.unknownYesRadioData = this._initialPatientAssessmentFormHelper.unknownYesRadioData;
					this.familyTypeRadioData = this._initialPatientAssessmentFormHelper.familyTypeRadioData;
					this.presentRadioData = this._initialPatientAssessmentFormHelper.presentRadioData;
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	private _subscribeFormBehavior(): void {
		this.initialPatientAssessmentForm.controls.receiveTreatmentBy.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (res === ReceiveTreatmentByTypeEnum.REFER_FROM) {
				this.initialPatientAssessmentForm.controls.receiveTreatmentByReferFromDescription.enable();
			} else {
				setTimeout(() => {
					this.initialPatientAssessmentForm.controls.receiveTreatmentByReferFromDescription.disable();
					this.initialPatientAssessmentForm.controls.receiveTreatmentByReferFromDescription.setValue(null);
				}, 0);
			}
		});

		this.initialPatientAssessmentForm.controls.deliveredBy.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (res === DeliveredByTypeEnum.PERSON_WHO_DELIVERS_THE_PATIENT) {
				this.initialPatientAssessmentForm.controls.deliveredByPersonWhoDeliversThePatientDescription.enable();
			} else {
				setTimeout(() => {
					this.initialPatientAssessmentForm.controls.deliveredByPersonWhoDeliversThePatientDescription.disable();
					this.initialPatientAssessmentForm.controls.deliveredByPersonWhoDeliversThePatientDescription.setValue(null);
				}, 0);
			}
		});

		this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformation.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ThePersonWhoProvidesInformationTypeEnum.FAMILY) {
					this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelationshipDescription.enable();
					this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelatedPersonDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelationshipDescription.disable();
						this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelationshipDescription.setValue(
							null
						);
						this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelatedPersonDescription.disable();
						this.initialPatientAssessmentForm.controls.thePersonWhoProvidesInformationSpecifyRelatedPersonDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.pastHistoryDisease.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (res === ConfirmationTypeEnum.YES) {
				this.initialPatientAssessmentForm.controls.pastHistoryDiseaseUnderlyingDiseaseDescription.enable();
			} else {
				setTimeout(() => {
					this.initialPatientAssessmentForm.controls.pastHistoryDiseaseUnderlyingDiseaseDescription.disable();
					this.initialPatientAssessmentForm.controls.pastHistoryDiseaseUnderlyingDiseaseDescription.setValue(null);
				}, 0);
			}
		});

		this.initialPatientAssessmentForm.controls.pastHistoryAdmission.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.pastHistoryAdmissionAmount.enable();
					this.initialPatientAssessmentForm.controls.pastHistoryAdmissionDateOfLastAdmission.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.pastHistoryAdmissionAmount.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryAdmissionAmount.setValue(null);
						this.initialPatientAssessmentForm.controls.pastHistoryAdmissionDateOfLastAdmission.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryAdmissionDateOfLastAdmission.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.pastHistorySurgeryHistory.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.pastHistorySurgeryHistorySpecifyDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.pastHistorySurgeryHistorySpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.pastHistorySurgeryHistorySpecifyDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergy.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === IsAllergyTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySpecifyDescription.enable();
					this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySymptonDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySpecifyDescription.setValue(null);
						this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySymptonDescription.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryDrugAllergySymptonDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergy.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === IsAllergyTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySpecifyDescription.enable();
					this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySymptonDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySpecifyDescription.setValue(null);
						this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySymptonDescription.disable();
						this.initialPatientAssessmentForm.controls.pastHistoryFoodAllergySymptonDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitFamilyType.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === FamilyTypeTypeEnum.GROUP) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcercise.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcercise.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinking.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingSpecifyHowOften.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresent.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingSpecifyHowOften.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingSpecifyHowOften.setValue(
							null
						);
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresent.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.setValue(
							null
						);
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresent.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === PresentTypeEnum.QUIT) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.enable();
				} else {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.disable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.setValue(
						null
					);
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.disable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.setValue(
						null
					);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmoking.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresent.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay.setValue(
							null
						);
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresent.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.setValue(
							null
						);
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.disable();
						this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresent.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === PresentTypeEnum.QUIT) {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.enable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.enable();
				} else {
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.disable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.setValue(
						null
					);
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.disable();
					this.initialPatientAssessmentForm.controls.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.setValue(
						null
					);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationFluidHeartRate.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === HeartRateTypeEnum.OTHER) {
					this.initialPatientAssessmentForm.controls.physicalExaminationFluidHeartRateOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidHeartRateOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidHeartRateOtherDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationFluidUrineCharacteristic.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === UrineCharacteristicTypeEnum.OTHER) {
					this.initialPatientAssessmentForm.controls.physicalExaminationFluidUrineCharacteristicOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidUrineCharacteristicOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidUrineCharacteristicOtherDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinWound.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinWoundDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinWoundDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinWoundDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinSwollen.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinSwollenDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinSwollenDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationFluidSkinSwollenDescription.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationAecrotionBreathing.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === BreathingTypeEnum.O2) {
					this.initialPatientAssessmentForm.controls.physicalExaminationAecrotionBreathingO2Description.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationAecrotionBreathingO2Description.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationAecrotionBreathingO2Description.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceCoffeeGround.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceOther.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionDigestiveJuiceOtherDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementConstipation.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementConstipationDay.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementConstipationDay.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementConstipationDay.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementDiarrhea.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementDiarrheaTimes.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementDiarrheaTimes.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationNutritionBowelMovementDiarrheaTimes.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationCommunicativeAbilitySpeaking.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === NormalStatusTypeEnum.ABNORMAL) {
					this.initialPatientAssessmentForm.controls.physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOther.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOther.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoExercise.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConfirmationTypeEnum.YES) {
					this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoExerciseSpecifyDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoExerciseSpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoExerciseSpecifyDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoSleep.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoSleepHours.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoSleepHours.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationActivityAndPsychoSleepHours.setValue(null);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationStimulationConsciousnessOther.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res === ConsciousnessOtherTypeEnum.OTHER) {
					this.initialPatientAssessmentForm.controls.physicalExaminationStimulationConsciousnessOtherDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationConsciousnessOtherDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationConsciousnessOtherDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegWeakness.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegBoneFracture.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexion.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription.setValue(
							null
						);
					}, 0);
				}
			});

		this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtension.valueChanges
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription.enable();
				} else {
					setTimeout(() => {
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription.disable();
						this.initialPatientAssessmentForm.controls.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription.setValue(
							null
						);
					}, 0);
				}
			});
	}
}
