import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { RelatedPersonTypeEnum } from "@shared/enums/related-person-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getDefaultErrorHandlerConfig, parseDate } from "@shared/functions";
import { DiagnosisForm } from "@shared/models/forms/examination-note.form";
import {
	IIpdAdmissionNotePhysicalExamAndHistoryForm,
	IpdAdmissionNotePhysicalExamAndHistoryForm
} from "@shared/models/forms/ipd-admission-note-physical-exam-and-history.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { IpdAdmissionNotePhysicalExamAndHistoryPayload } from "@shared/models/payload/ipd-admission-note-physical-exam-and-history.payload";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Observable, catchError, finalize, forkJoin, map, of, switchMap, tap } from "rxjs";

@Component({
	selector: "app-physical-exam-and-history",
	templateUrl: "./physical-exam-and-history.component.html",
	styleUrls: ["./physical-exam-and-history.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PhysicalExamAndHistoryComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) organizationId: string;

	protected isLoading: Boolean = false;
	protected ipdAdmissionNotePhysicalExamAndHistoryForm: FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm> =
		new FormGroup(new IpdAdmissionNotePhysicalExamAndHistoryForm());
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this._ipdRequestStateService.currentIPDAdmission?.doctor_uuid
			? [this._ipdRequestStateService.currentIPDAdmission?.doctor_uuid]
			: undefined;

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			department: this._ipdRequestStateService.currentIPDAdmission?.department_uuid
		};

		return this._opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.IPD_ADMISSION_NOTE_PHYSICAL_EXAM_AND_HISTORY
	);
	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly StaffTypeEnum = StaffTypeEnum;

	private readonly _admissionId: number;

  public vitalRangeData: any = [];
  public fieldRangeExceed: any = {
    temperature: false,
    pulseRate: false,
    respiratoryRate: false,
    bpSystolic: false,
    bpDiastolic: false
  };

	constructor(
		private _authenticationService: AuthenticationService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _opdWrapperService: OpdWrapperService,
		private _cdr: ChangeDetectorRef,
		private _matDialog: MatDialog,
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _ipdAdmissionNoteWrapperService: IpdAdmissionNoteWrapperService,
		private _admitRequestWrapperService: AdmitRequestWrapperService,
		private _formService: FormService,
		activatedRoute: ActivatedRoute
	) {
		super();

		this._admissionId = Number(activatedRoute.snapshot.params["admissionId"]);

		this._getNote();
	}

  ngOnInit(): void {
    this.getVitalRangeData();
  }

	public form(): FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm> {
		return this.ipdAdmissionNotePhysicalExamAndHistoryForm;
	}

	public addUpdateForm(): void {
		if (this.ipdAdmissionNotePhysicalExamAndHistoryForm.invalid) {
			this.ipdAdmissionNotePhysicalExamAndHistoryForm.markAllAsTouched();
			this._utilityService.scrollToError();
			this._cdr.markForCheck();

			return;
		}

		if (this.currentUser.medType?.label !== StaffTypeEnum.DOCTOR && !this.currentUser.isSuperAdmin) {
			this._utilityService.displayErrorSnackbarWithMessage(
				this._translocoService.translate("only_doctor_can_update_the_form", {}, "ipd")
			);

			return;
		}

		this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.diagnosis.updateValueAndValidity({ emitEvent: false });
		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;
		const payload: IpdAdmissionNotePhysicalExamAndHistoryPayload =
			IpdAdmissionNotePhysicalExamAndHistoryPayload.mapFromFormModel(
				this.ipdAdmissionNotePhysicalExamAndHistoryForm.value,
				currentIpdAdmission?.patient_uuid!,
				this.currentUser.idUlid,
				currentIpdAdmission?.hospital_uuid!,
				currentIpdAdmission!.an!.toString(),
				currentIpdAdmission?.bookedBed?.bed_info?.room_info?.ward?.id!,
				currentIpdAdmission?.bookedBed?.bed_info?.room_info?.id!,
				currentIpdAdmission?.bookedBed?.bed_info?.id!
			);

		let obs$: Observable<string>;
		let successMessage = this._translocoService.translate(
			"admission_note_physical_exam_and_history_form_create_successfully",
			{},
			"ipd"
		);

		if (this.ipdAdmissionNotePhysicalExamAndHistoryForm.value.id) {
			obs$ = this._ipdAdmissionNoteWrapperService.updatePhysicalExamAndHistory(payload);
			successMessage = this._translocoService.translate(
				"admission_note_physical_exam_and_history_form_update_successfully",
				{},
				"ipd"
			);
		} else {
			obs$ = this._ipdAdmissionNoteWrapperService.addPhysicalExamAndHistory(payload);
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
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected reload(): void {
		this._getNote();
	}

	protected onPrint(): void {
		this._matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: (filters: { id: number; language: number; languageName: string }) => {
					return this._ipdAdmissionNoteWrapperService.printPhysicalExamAndHistory(
						this.ipdAdmissionNotePhysicalExamAndHistoryForm.value.id!
					);
				},
				filters: {
					id: 0
				}
			}
		});
	}

	protected onRecordByChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.recordByName.setValue(data?.value as string);
	}

	protected onRecordByInitialValueSet(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.recordByName.setValue(data?.value as string);

		this._formService.setInitialFormValue({
			initialPatientAssessmentForm: undefined,
			physicalExamAndHistory: this.ipdAdmissionNotePhysicalExamAndHistoryForm.getRawValue()
		});
	}

	private _getNote(): void {
		this.isLoading = true;

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;

		this._ipdAdmissionNoteWrapperService
			.getPhysicalExamAndHistory(currentIpdAdmission!.an!.toString())
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(resPhysicalExam => {
					if (resPhysicalExam.length) {
						this.ipdAdmissionNotePhysicalExamAndHistoryForm = new FormGroup(
							IpdAdmissionNotePhysicalExamAndHistoryForm.mapFromViewModel(resPhysicalExam.at(0)!)
						);
					}

					return resPhysicalExam.length
						? of(resPhysicalExam)
						: forkJoin([
								currentIpdAdmission!.visit_uuid
									? this._ipdAdmissionNoteWrapperService.getOpdExaminationNote(currentIpdAdmission!.visit_uuid).pipe(
											catchError(err => {
												return of({} as ExaminationNoteViewModel);
											})
									  )
									: of({} as any),
								this._ipdAdmissionNoteWrapperService.getPatientPastHistory(currentIpdAdmission!.patient_uuid),
								this._ipdAdmissionNoteWrapperService.getPatientAllergy(currentIpdAdmission!.patient_uuid),
								this._ipdAdmissionNoteWrapperService.getFamilyHistory(currentIpdAdmission!.patient_uuid),
								this._admitRequestWrapperService.getAdmitRequestById(this._admissionId)
						  ]).pipe(
								tap(([resOpdExaminationNote, resPastHistory, resPatientAllergy, resFamilyHistory, resAdmitRequest]) => {
									this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.admissionDate.setValue(
										parseDate(
											this._ipdRequestStateService.currentIPDAdmission?.start_date!,
											DAYJS_DATE_FORMAT,
											DATE_PAYLOAD_FORMAT
										)
									);
									this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.admissionTime.setValue(
										this._ipdRequestStateService.currentIPDAdmission?.start_time!
									);

									if ((resOpdExaminationNote?.chief_complaint ?? []).at(0)?.present_illness) {
										const presentIllness = (resOpdExaminationNote.chief_complaint ?? []).at(0)?.present_illness;
										this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.presentIllness.setValue(
											presentIllness ?? null
										);
									}

									if ((resPastHistory.items ?? []).length) {
										this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.pastHistory.setValue(
											resPastHistory.items
												.map(element => element?.note)
												.filter(Boolean)
												.join(", ") ?? null
										);
									}

									if ((resPatientAllergy.items ?? []).length) {
										this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.drugAndSubstanceAllergy.setValue(
											resPatientAllergy.items
												.map(element => element?.note)
												.filter(Boolean)
												.join(", ") ?? null
										);
									}

									if ((resFamilyHistory.patientFamilyHistoryDetails ?? []).length) {
										const diseaseOfFather: Array<string> = [];
										const diseaseOfMother: Array<string> = [];
										const diseaseOfSiblings: Array<string> = [];
										const diseaseOfOther: Array<string> = [];

										for (const disease of resFamilyHistory.patientFamilyHistoryDetails) {
											switch (disease.patientRelation.label) {
												case RelatedPersonTypeEnum.FATHER: {
													diseaseOfFather.push(disease.title);
													break;
												}
												case RelatedPersonTypeEnum.MOTHER: {
													diseaseOfMother.push(disease.title);
													break;
												}
												case RelatedPersonTypeEnum.SIBLINGS: {
													diseaseOfSiblings.push(disease.title);
													break;
												}
												default: {
													diseaseOfOther.push(disease.title);
													break;
												}
											}
										}

										this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.personalHistoryAndFamilyHistory.setValue(
											[...diseaseOfFather, ...diseaseOfMother, ...diseaseOfSiblings, ...diseaseOfOther].join(", ")
										);
									}

									if (resAdmitRequest?.admit_diagnosis?.length) {
										for (const diagnosis of resAdmitRequest?.admit_diagnosis) {
											const diagnosisForms: FormGroup<DiagnosisForm> =
												IpdAdmissionNotePhysicalExamAndHistoryForm.mapDiagnosisFromViewModel(diagnosis);
											this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.diagnosis.controls.push(diagnosisForms);
										}
										this.ipdAdmissionNotePhysicalExamAndHistoryForm.controls.diagnosis.updateValueAndValidity({
											emitEvent: false
										});
									}
								}),
								map(_ => resPhysicalExam)
						  );
				}),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: resPhysicalExam => {
					this._formService.setInitialFormValue({
						initialPatientAssessmentForm: undefined,
						physicalExamAndHistory: this.ipdAdmissionNotePhysicalExamAndHistoryForm.getRawValue()
					});
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	public getVitalRangeData() {
		this._opdWrapperService
			.getVitalRangeData({})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.vitalRangeData = response;
				},
				error: err => this._utilityService.displayErrorSnackbar(err)
			});
	}

  public onChangeValue(fieldValue: number | null | undefined, fieldName: string) {
    if (!fieldValue) return;

    const vitalFieldMap: { [key: string]: string } = {
      temperature: "Temp",
      pulseRate: "PR(bpm)",
      respiratoryRate: "RR/min",
      bpSystolic: "BP Systolic",
      bpDiastolic: "BP Dyastolic"
    };

    if (vitalFieldMap[fieldName] && !isNaN(fieldValue)) {
      const rangeKey = vitalFieldMap[fieldName];
      const rangeData = this.vitalRangeData.find((vital: any) => vital.alert_name === rangeKey);

      if (rangeData) {
        const { min_range, max_range } = rangeData;
        this.fieldRangeExceed[fieldName] = !(fieldValue >= Number(min_range) && fieldValue <= Number(max_range));
      }
    }
  }
}
