import { HttpErrorResponse } from "@angular/common/http";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { formatDate, getCurrentDateTime, getDefaultErrorHandlerConfig, parseDate } from "@shared/functions";
import { IIpdDischargeSummaryForm, IpdDischargeSummaryForm } from "@shared/models/forms/ipd-discharge-summary.form";
import { IpdDischargeSummaryPayload } from "@shared/models/payload/ipd-discharge-summary.payload";
import { IIpdDischargeSummaryView } from "@shared/models/view/ipd-discharge-summary.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { IpdDischargeSummaryWrapperService } from "@shared/services/local-services/wrapper/ipd-discharge-summary-wrapper.service";
import { catchError, EMPTY, filter, finalize, forkJoin, map, Observable, of, skip, switchMap, tap } from "rxjs";
import { IPatientStatusOutput, PatientStatusComponent } from "./patient-status";
import { ActivatedRoute } from "@angular/router";
import { DischargeOrderComponent, IDischargeOrderOutput } from "./discharge-order";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { DischargeSummaryStatusEnum } from "@shared/enums/discharge-summary-status.enum";
import { MatDialog } from "@angular/material/dialog";
import { ReverseConfirmationDialogComponent } from "./reverse-confirmation-dialog/reverse-confirmation-dialog.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { IUploadDocumentOutput, UploadDocumentComponent } from "./upload-document";
import {
	IIpdAdmissionNotePhysicalExamAndHistoryForm,
	IpdAdmissionNotePhysicalExamAndHistoryForm
} from "@shared/models/forms/ipd-admission-note-physical-exam-and-history.form";
import { IpdAdmissionNotePhysicalExamAndHistoryPayload } from "@shared/models/payload/ipd-admission-note-physical-exam-and-history.payload";
import { IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { AdmitRequestViewModel } from "@shared/models/view/admit-request.view";
import { DiagnosisForm } from "@shared/models/forms/examination-note.form";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";

@Component({
	selector: "app-discharge-summary",
	templateUrl: "./discharge-summary.component.html",
	styleUrls: ["./discharge-summary.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class DischargeSummaryComponent extends BaseComponent implements OnInit, IConfirmationGuard {
	@ViewChild(PatientStatusComponent) private _patientStatusComponent: IPatientStatusOutput;
	@ViewChild(DischargeOrderComponent) private _dischargeOrderComponent: IDischargeOrderOutput;
	@ViewChild(UploadDocumentComponent) private _uploadDocumentComponent: IUploadDocumentOutput;

	public isSaved: boolean;
	public icon: string = "save";
	public title: string;
	public description: string = this._translocoService.translate(
		"discharge_summary_save_changes_description",
		{},
		"ipd"
	);
	public saveButtonIcon: string = "save";

	protected ipdDischargeSummaryForm: FormGroup<IIpdDischargeSummaryForm>;
	protected isLoading: boolean = false;
	protected currentStatus: DischargeSummaryStatusEnum | undefined;
	protected finalDischargeDateTime: string | undefined;
	protected finalDischargeByUser: string | undefined;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.IPD_DISCHARGE_SUMMARY);
	protected readonly DischargeSummaryStatusEnum = DischargeSummaryStatusEnum;

	private _ipdAdmissionNotePhysicalExamAndHistoryForm: FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm> =
		new FormGroup(new IpdAdmissionNotePhysicalExamAndHistoryForm());

	private readonly ipdVisitUuid: string = this._activatedRoute.snapshot.queryParams["visitId"];
	private readonly _admissionId: number;
  isViewOnly: boolean=false;

	constructor(
		private _authenticationService: AuthenticationService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _ipdAdmissionNoteWrapperService: IpdAdmissionNoteWrapperService,
		private _ipdDischargeSummaryWrapperService: IpdDischargeSummaryWrapperService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _globalErrorHandlerService: GlobalErrorHandlerService,
		private _translocoService: TranslocoService,
		private _activatedRoute: ActivatedRoute,
		private _matDialog: MatDialog,
		private _admitRequestWrapperService: AdmitRequestWrapperService,
    private _ipdWrapperService: IpdWrapperService,
	) {
		super();

		this._admissionId = Number(_activatedRoute.snapshot.params["admissionId"]);

		this._getInitialData();

		this._ipdRequestStateService._ipdConfig$.pipe(skip(1), this.pickUntil()).subscribe(config => {
			this.saveChanges();
		});
	}

	ngOnInit() {
    this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"] ?? false;
  }

	public hasChanges(): boolean {
		return this.ipdDischargeSummaryForm.pristine;
	}

	public saveChanges(isInitiateDischargeSummary: boolean = false): void {
		if (this.ipdDischargeSummaryForm.pristine && !isInitiateDischargeSummary) {
			const message = this._translocoService.translate("no_new_changes_found_message", {}, "ipd");
			this._utilityService.showSnackBarCloseLabel(message, "info");

			return;
		}

		if (this.ipdDischargeSummaryForm.invalid) {
			this.ipdDischargeSummaryForm.markAllAsTouched();
			this._cdr.markForCheck();
			this._patientStatusComponent?.refreshView();
			this._utilityService.scrollToError();

			return;
		}

		this.isLoading = true;
		this._cdr.markForCheck();

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;
		const payloadDischargeSummary: IpdDischargeSummaryPayload = IpdDischargeSummaryPayload.mapFromFormModel(
			this.ipdDischargeSummaryForm.getRawValue(),
			currentIpdAdmission?.id!,
			this.ipdVisitUuid
		);

		if (!this._ipdAdmissionNotePhysicalExamAndHistoryForm.value.recordBy) {
			this._ipdAdmissionNotePhysicalExamAndHistoryForm.controls.recordBy.setValue(
				this.ipdDischargeSummaryForm.value.doctorUuid!
			);
			this._ipdAdmissionNotePhysicalExamAndHistoryForm.controls.recordByName.setValue(
				this.ipdDischargeSummaryForm.value.doctorName!
			);
		}

		this.ipdDischargeSummaryForm.controls.diagnosis.updateValueAndValidity({
			emitEvent: false
		});

		const payloadAdmissionNote: IpdAdmissionNotePhysicalExamAndHistoryPayload =
			IpdAdmissionNotePhysicalExamAndHistoryPayload.mapFromFormModel(
				{
					...this._ipdAdmissionNotePhysicalExamAndHistoryForm?.getRawValue(),
					diagnosis: this.ipdDischargeSummaryForm.getRawValue().diagnosis
				},
				currentIpdAdmission?.patient_uuid!,
				this._authenticationService.currentUser.idUlid,
				currentIpdAdmission?.hospital_uuid!,
				currentIpdAdmission!.an!.toString(),
				currentIpdAdmission?.bookedBed?.bed_info?.room_info?.ward?.id!,
				currentIpdAdmission?.bookedBed?.bed_info?.room_info?.id!,
				currentIpdAdmission?.bookedBed?.bed_info?.id!
			);
		const deletedFiles$ = this._getDeletedFilesObs();

		of(true)
			.pipe(
				switchMap(() => (deletedFiles$.length ? forkJoin([...deletedFiles$]) : of(true))),
				switchMap(() =>
					forkJoin([
						this._ipdAdmissionNotePhysicalExamAndHistoryForm.value.id
							? this._ipdAdmissionNoteWrapperService.updatePhysicalExamAndHistory(payloadAdmissionNote)
							: this._ipdAdmissionNoteWrapperService.addPhysicalExamAndHistory(payloadAdmissionNote),
						this._ipdDischargeSummaryWrapperService.saveDischargeSummary(payloadDischargeSummary)
					])
				),
				switchMap(([resAdmissionNote, resDischargeSummary]) => {
					return isInitiateDischargeSummary
						? this._ipdDischargeSummaryWrapperService.initiateDischargeSummaryStatus(
								{
									initiated_by: this._authenticationService.currentUser.idUlid,
									initiated_at: formatDate(getCurrentDateTime(), "DD-MM-YYYY hh:mm:ss")
								},
								currentIpdAdmission!.id
						  )
						: resDischargeSummary;
				}),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate(
						isInitiateDischargeSummary ? "discharge_initiate_successfully" : "discharge_summary_update_successfully",
						{},
						"ipd"
					);
					this._utilityService.showSnackBarCloseLabel(message);

					this._getInitialData();
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected onPageReload(): void {
		this._getInitialData();
	}

	protected initiateDischargeSummary(): void {
		this.saveChanges(true);
	}

	protected updateFinalDischarge(): void {
		this.isLoading = true;

		if (this.ipdDischargeSummaryForm.invalid) {
			this.ipdDischargeSummaryForm.markAllAsTouched();
			this._cdr.markForCheck();
			this._patientStatusComponent?.refreshView();
			this._utilityService.scrollToError();

			return;
		}

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;

		this._ipdDischargeSummaryWrapperService
			.updateFinalDischargeSummaryStatus(
				{
					completed_by: this._authenticationService.currentUser.idUlid,
					completed_at: formatDate(getCurrentDateTime(), "DD-MM-YYYY HH:mm:ss")
				},
				currentIpdAdmission!.id
			)
			.pipe(
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate("final_discharge_and_release_bed_successfully", {}, "ipd");
					this._utilityService.showSnackBarCloseLabel(message);

					this._getInitialData();
          this.updateCurrentIPDAdmission(currentIpdAdmission!.id);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

  private updateCurrentIPDAdmission(admissionId: number) {
    this._ipdWrapperService.getAdmissionById(admissionId).pipe(this.pickFirstOrUntil()).subscribe(res => {
      this._ipdRequestStateService.setCurrentIPDAdmission(res);
    })
  }

	protected reverseDischargeStatus(): void {
		this._matDialog
			.open(ReverseConfirmationDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(
				filter(Boolean),
				tap(() => {
					this.isLoading = true;
					this._cdr.markForCheck();
				}),
				switchMap(res => {
					const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;

					return this._ipdDischargeSummaryWrapperService.reverseDischargeSummaryStatus(res, currentIpdAdmission!.id);
				}),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate("discharge_summary_reverse_successfully", {}, "ipd");
					this._utilityService.showSnackBarCloseLabel(message);

					this._getInitialData();
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private _getInitialData(): void {
		this.isLoading = true;

		const currentIpdAdmission = this._ipdRequestStateService.currentIPDAdmission;

		forkJoin([
			this._ipdAdmissionNoteWrapperService.getPhysicalExamAndHistory(currentIpdAdmission!.an!.toString()),
			this._ipdDischargeSummaryWrapperService.getDischargeSummary(currentIpdAdmission!.id).pipe(
				catchError((err: HttpErrorResponse) => {
					if (err.error?.data === "Summary details not found.") return of({} as IIpdDischargeSummaryView);
					this._globalErrorHandlerService.setLoadingError(err, ErrorHandlerEnum.IPD_DISCHARGE_SUMMARY);

					throw err;
				})
			)
		])
			.pipe(
				switchMap(([resPhysicalExamAndHistory, resDischargeSummary]) => {
					if (resPhysicalExamAndHistory.length) {
						return of({} as AdmitRequestViewModel).pipe(
							map(resAdmitRequest => {
								return { resPhysicalExamAndHistory, resDischargeSummary, resAdmitRequest };
							})
						);
					} else {
						return this._admitRequestWrapperService.getAdmitRequestById(this._admissionId).pipe(
							map(resAdmitRequest => {
								return { resPhysicalExamAndHistory, resDischargeSummary, resAdmitRequest };
							})
						);
					}
				}),
				this.pickFirstOrUntil(),
				tap(res => {
					this._ipdAdmissionNotePhysicalExamAndHistoryForm.controls.admissionDate.setValue(
						res.resPhysicalExamAndHistory?.at(0)?.admissionDate
							? formatDate(res.resPhysicalExamAndHistory?.at(0)?.admissionDate!)
							: parseDate(
									this._ipdRequestStateService.currentIPDAdmission?.start_date!,
									DAYJS_DATE_FORMAT,
									DATE_PAYLOAD_FORMAT
							  )
					);
					this._ipdAdmissionNotePhysicalExamAndHistoryForm.controls.admissionTime.setValue(
						res.resPhysicalExamAndHistory?.at(0)?.admissionTime ??
							this._ipdRequestStateService.currentIPDAdmission?.start_time!
					);
				}),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					this.ipdDischargeSummaryForm?.controls?.diagnosis?.reset();

					this.ipdDischargeSummaryForm = new FormGroup(
						IpdDischargeSummaryForm.mapFromViewModel(
							res.resDischargeSummary,
							res.resPhysicalExamAndHistory.at(0),
							this._ipdRequestStateService.currentIPDAdmission?.doctor_uuid
						)
					);

					if (res.resPhysicalExamAndHistory.length) {
						this._ipdAdmissionNotePhysicalExamAndHistoryForm = new FormGroup(
							IpdAdmissionNotePhysicalExamAndHistoryForm.mapFromViewModel(res.resPhysicalExamAndHistory.at(0)!)
						);
					} else if (res.resAdmitRequest?.admit_diagnosis?.length) {
						for (const diagnosis of res.resAdmitRequest?.admit_diagnosis) {
							const diagnosisForms: FormGroup<DiagnosisForm> =
								IpdAdmissionNotePhysicalExamAndHistoryForm.mapDiagnosisFromViewModel(diagnosis);
							this.ipdDischargeSummaryForm.controls.diagnosis.controls.push(diagnosisForms);
						}
						this.ipdDischargeSummaryForm.controls.diagnosis.updateValueAndValidity({
							emitEvent: false
						});
					}

					this.currentStatus = res.resDischargeSummary.dischargeSummaryStatus?.name as any;
					this.finalDischargeDateTime = res.resDischargeSummary.completedAt as string;
					this.finalDischargeByUser = res.resDischargeSummary.updatedByName as string;

					setTimeout(() => {
						this._dischargeOrderComponent?.refreshOrderEnum();
						this._uploadDocumentComponent?.refreshUploadedList();
					}, 0);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private _getDeletedFilesObs(): Array<Observable<IBaseV2<string>>> {
		const obsList: Array<Observable<IBaseV2<string>>> = [];

		for (const data of this.ipdDischargeSummaryForm.value.uploadedDocuments ?? []) {
			if ((data.is_active ?? 1) === 0)
				obsList.push(
					this._ipdDischargeSummaryWrapperService.deleteTemplateFile(data.id).pipe(catchError(err => EMPTY))
				);
		}

		return obsList;
	}
}
