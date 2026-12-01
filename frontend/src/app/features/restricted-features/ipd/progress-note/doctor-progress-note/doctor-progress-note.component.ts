import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import {
	convertDateFormatToStringFormat,
	formatLocalDateTime,
	getCurrentDateTime,
	trackByIndex
} from "@shared/functions";
import { IIpdDoctorProgressNoteTemplateForm } from "@shared/models/forms/ipd-doctor-progress-note-template.form";
import {
	IIpdDoctorProgressNotesForm,
	IpdDoctorProgressNoteFormModel,
	IpdDoctorProgressNotesFormModel
} from "@shared/models/forms/ipd-doctor-progress-note.form";
import { IIpdDoctorProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteFilters";
import { IpdDoctorProgressNotePayload } from "@shared/models/payload/ipd-doctor-progress-note.payload";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdProgressNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-progress-note-wrapper.service";
import { CalendarView } from "angular-calendar";
import moment from "moment";
import { Subject, catchError, filter, finalize, of, switchMap, tap } from "rxjs";

@Component({
	selector: "app-doctor-progress-note",
	templateUrl: "./doctor-progress-note.component.html",
	styleUrls: ["./doctor-progress-note.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class DoctorProgressNoteComponent extends BaseComponent implements OnInit {
	protected isLoading: Boolean = true;
	protected doctorProgressNoteForm: FormGroup<IIpdDoctorProgressNotesForm>;
	protected selectedOrderIndex: number | undefined;
	protected viewDate = new Date();
	protected triggerDoctorProgressNoteCardViewRefresh$: Subject<void> = new Subject();
	protected admissionDate: Date | string;

	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly CalendarView = CalendarView;
	protected readonly trackByIndex = trackByIndex;
	protected readonly StaffTypeEnum = StaffTypeEnum;
	protected readonly todayDate = getCurrentDateTime();

	private _triggerSearch$: Subject<void> = new Subject();

	constructor(
		private _ipdProgressNoteWrapperService: IpdProgressNoteWrapperService,
		private _IPDRequestStateService: IPDRequestStateService,
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _cdr: ChangeDetectorRef,
		private _matDialog: MatDialog,
		private _authenticationService: AuthenticationService,
		private _formService: FormService
	) {
		super();

		this._subscribeGetDoctorProgressNoteList();

		this._IPDRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this.admissionDate = res.admission_date
				? convertDateFormatToStringFormat(res.admission_date, "DD-MM-YYYY HH:mm")
				: this.todayDate;

			this._triggerSearch$.next();
		});
	}

	ngOnInit() {}

	public formLength(): number {
		return this.doctorProgressNoteForm?.controls?.notes?.controls?.length ?? 0;
	}

	public form(): FormGroup<IIpdDoctorProgressNotesForm> {
		return this.doctorProgressNoteForm;
	}

	protected decreaseDate(): void {
		this.viewDate = moment(this.viewDate).add(-1, "days").toDate();
		this._triggerSearch$.next();
	}

	protected increaseDate(): void {
		this.viewDate = moment(this.viewDate).add(1, "days").toDate();
		this._triggerSearch$.next();
	}

	protected inputDateChanged(selectedDate: { date: Date | null; viewMode: "day" | "month" | "year" }) {
		if (!selectedDate.date) return;

		this.viewDate = selectedDate.date;
		this._triggerSearch$.next();
	}

	protected setSelectedOrderIndex(index: number): void {
		if (
			this.selectedOrderIndex !== undefined &&
			this.doctorProgressNoteForm.controls.notes.at(this.selectedOrderIndex).invalid
		) {
			this.doctorProgressNoteForm.markAllAsTouched();
			this.triggerDoctorProgressNoteCardViewRefresh$.next();
			this._utilityService.scrollToError();

			return;
		}

		this.selectedOrderIndex = index;
	}

	protected onSelectTemplate(
		templateData: SearchShortcutV2ViewModel<IIpdDoctorProgressNoteTemplateForm>,
		index: number
	): void {
		this.doctorProgressNoteForm.controls.notes.at(index).patchValue({
			subjective: templateData.formdGroup.value.subjective,
			objective: templateData.formdGroup.value.objective,
			assessment: templateData.formdGroup.value.assessment,
			plan: templateData.formdGroup.value.plan
		});
		this.doctorProgressNoteForm.controls.notes.at(index).markAsDirty();
	}

	protected onUpdateAndApply(formValue: FormGroup<IIpdDoctorProgressNoteTemplateForm>["value"], index: number): void {
		this.doctorProgressNoteForm.controls.notes.at(index).patchValue({
			subjective: formValue.subjective,
			objective: formValue.objective,
			assessment: formValue.assessment,
			plan: formValue.plan
		});
		this.doctorProgressNoteForm.controls.notes.at(index).markAsDirty();
	}

	protected openDeleteDialog() {
		const id: number | null | undefined = this.doctorProgressNoteForm.controls.notes.at(this.selectedOrderIndex!).value
			.id;

		if (!id) {
			this.doctorProgressNoteForm.controls.notes.removeAt(this.selectedOrderIndex!);

			return;
		}

		this._matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this._translocoService.selectTranslate("delete_doctor_progress_note_description", {}, "ipd"),
					title: this._translocoService.selectTranslate("delete_doctor_progress_note_title", {}, "ipd"),
					deleteActionCallback: () =>
						this._ipdProgressNoteWrapperService.deleteDoctorProgressNote(id!).pipe(
							tap(() => {
								this.isLoading = true;
								this._cdr.markForCheck();
							})
						),
					successMsg: this._translocoService.translate("delete_doctor_progress_note_success_msg", {}, "ipd")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					this._triggerSearch$.next();
				}
			});
	}

	public addBlankNote(): void {
		if (this.doctorProgressNoteForm.invalid) {
			this.doctorProgressNoteForm.markAllAsTouched();
			this.triggerDoctorProgressNoteCardViewRefresh$.next();
			this._utilityService.scrollToError();

			return;
		}

		const currentIpdAdmission = this._IPDRequestStateService.currentIPDAdmission;
		const currentIpdVisit = this._IPDRequestStateService.currentIPDVisit;

		this.doctorProgressNoteForm.controls.notes.push(new FormGroup(new IpdDoctorProgressNoteFormModel()));
		this.selectedOrderIndex = this.doctorProgressNoteForm.controls.notes.length - 1;

		this.doctorProgressNoteForm.controls.notes.at(-1).patchValue({
			patientId: currentIpdAdmission?.patient_id ?? currentIpdVisit?.patientId,
			patientUuid: currentIpdAdmission?.patient_uuid ?? currentIpdVisit?.patientIdUlid,
			doctorName: `${this.currentUser.firstName ? this.currentUser.firstName : ""}${
				this.currentUser.lastName ? " " + this.currentUser.lastName : ""
			}`,
			doctorUuid: this.currentUser.idUlid,
			hospitalUuid: currentIpdAdmission?.hospital_uuid,
			admissionNumber:
				currentIpdAdmission?.admission_no?.toString() ?? currentIpdVisit?.admissionNo?.toString() ?? null,
			progressNoteDate: formatLocalDateTime(this.viewDate, DAYJS_DATE_FORMAT)
		});
		this.doctorProgressNoteForm.controls.notes.at(-1).updateValueAndValidity();

		this._cdr.markForCheck();
	}

	public addUpdateProgressNote(): void {
		if (this.doctorProgressNoteForm.invalid) {
			this.doctorProgressNoteForm.markAllAsTouched();
			this.triggerDoctorProgressNoteCardViewRefresh$.next();
			this._utilityService.scrollToError();

			return;
		}

		const notes: IpdDoctorProgressNotePayload[] =
			this.doctorProgressNoteForm.controls.notes?.controls
				.filter(element => element.dirty)
				.map(element => IpdDoctorProgressNotePayload.mapFromFormModel(element.value)) ?? [];

		if (!notes.length) {
			const message = this._translocoService.translate("no_new_changes_found_message", {}, "ipd");
			this._utilityService.showSnackBarCloseLabel(message, "info");

			return;
		}

		this.isLoading = true;

		this._ipdProgressNoteWrapperService
			.addUpdateDoctorProgressNote(notes)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = this._translocoService.translate("doctor_progress_note_update_successfully", {}, "ipd");
					this._utilityService.showSnackBarCloseLabel(message);
					this._triggerSearch$.next();
				},
				error: err => {
					this.isLoading = false;
					this._cdr.markForCheck();
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}

	private _subscribeGetDoctorProgressNoteList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
					this._cdr.markForCheck();
				}),
				switchMap(() => {
					const currentIpdAdmission = this._IPDRequestStateService.currentIPDAdmission;
					const currentIpdVisit = this._IPDRequestStateService.currentIPDVisit;
					const filters: IIpdDoctorProgressNoteFilters = {
						page_no: 1,
						page_size: 9999999,
						// doctor_uuid: this.currentUser.idUlid,
						admission_number:
							currentIpdAdmission?.admission_no?.toString() ?? currentIpdVisit?.admissionNo?.toString() ?? undefined,
						progress_note_date_range: {
							type: "exact",
							date: formatLocalDateTime(this.viewDate, DAYJS_DATE_FORMAT)
						}
					};

					return this._ipdProgressNoteWrapperService.getDoctorProgressNotes(filters).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of([]);
						}),
						finalize(() => {
							this.isLoading = false;
							this._cdr.markForCheck();
						})
					);
				})
			)
			.subscribe({
				next: response => {
					this.selectedOrderIndex = undefined;
					this.doctorProgressNoteForm = new FormGroup(IpdDoctorProgressNotesFormModel.mapFromViewModel(response));
					const tempForm = this._formService.getInitialFormValue();
					this._formService.setInitialFormValue({
						...tempForm,
						doctorProgressNoteForm: this.doctorProgressNoteForm.getRawValue()
					});
				}
			});
	}
}
