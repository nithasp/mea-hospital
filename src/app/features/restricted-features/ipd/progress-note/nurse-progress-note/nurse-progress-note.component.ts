import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DIALOG_WIDTH, MODAL_WIDTH_SM } from "@shared/constants/utility";
import {
	convertDateFormatToStringFormat,
	formatLocalDateTime,
	getCurrentDateTime,
	trackByIndex
} from "@shared/functions";
import {
	IIpdNurseProgressNotesForm,
	IpdNurseProgressNoteFormModel,
	IpdNurseProgressNotesFormModel
} from "@shared/models/forms/ipd-nurse-progress-note.form";
import { IIpdNurseProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteFilters";
import { IpdNurseProgressNotePayload } from "@shared/models/payload/ipd-nurse-progress-note.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdProgressNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-progress-note-wrapper.service";
import { CalendarView } from "angular-calendar";
import moment from "moment";
import { Subject, catchError, filter, finalize, of, switchMap, tap } from "rxjs";
import { NurseProgressNoteTableComponent } from "./nurse-progress-note-table/nurse-progress-note-table.component";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { FormService } from "@shared/services/global-services/base/form.service";

@Component({
	selector: "app-nurse-progress-note",
	templateUrl: "./nurse-progress-note.component.html",
	styleUrls: ["./nurse-progress-note.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class NurseProgressNoteComponent extends BaseComponent implements OnInit {
	@ViewChild(NurseProgressNoteTableComponent) private _nurseProgressNoteTableComponent: NurseProgressNoteTableComponent;
	protected isLoading: Boolean = true;
	protected nurseProgressNoteForm: FormGroup<IIpdNurseProgressNotesForm>;
	protected viewDate = new Date();
	protected triggerNurseProgressNoteCardViewRefresh$: Subject<void> = new Subject();
	protected admissionDate: Date | string;

	protected readonly CalendarView = CalendarView;
	protected readonly trackByIndex = trackByIndex;
	protected readonly StaffTypeEnum = StaffTypeEnum;
	protected readonly currentUser = this._authenticationService.currentUser;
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

		this._subscribeGetNurseProgressNoteList();

		this._IPDRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this.admissionDate = res.admission_date
				? convertDateFormatToStringFormat(res.admission_date, "DD-MM-YYYY HH:mm")
				: this.todayDate;
			this._triggerSearch$.next();
		});
	}

	public formLength(): number {
		return this.nurseProgressNoteForm?.controls?.notes?.controls?.length ?? 0;
	}

	public form(): FormGroup<IIpdNurseProgressNotesForm> {
		return this.nurseProgressNoteForm;
	}

	ngOnInit() {}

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

	protected openDeleteDialog(index: number) {
		const id: number | null | undefined = this.nurseProgressNoteForm.controls.notes.at(index).value.id;

		if (!id) {
			this.nurseProgressNoteForm.controls.notes.removeAt(index);
			this._nurseProgressNoteTableComponent.selectedIndex = undefined;

			return;
		}

		this._matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this._translocoService.selectTranslate("delete_nurse_progress_note_description", {}, "ipd"),
					title: this._translocoService.selectTranslate("delete_nurse_progress_note_title", {}, "ipd"),
					deleteActionCallback: () =>
						this._ipdProgressNoteWrapperService.deleteNurseProgressNote(id!).pipe(
							tap(() => {
								this.isLoading = true;
								this._cdr.markForCheck();
							})
						),
					successMsg: this._translocoService.translate("delete_nurse_progress_note_success_msg", {}, "ipd")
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
		if (this.nurseProgressNoteForm.invalid) {
			this.nurseProgressNoteForm.markAllAsTouched();
			this.triggerNurseProgressNoteCardViewRefresh$.next();
			this._utilityService.scrollToError();

			return;
		}

		const currentIpdAdmission = this._IPDRequestStateService.currentIPDAdmission;
		const currentIpdVisit = this._IPDRequestStateService.currentIPDVisit;

		this.nurseProgressNoteForm.controls.notes.push(new FormGroup(new IpdNurseProgressNoteFormModel()));
		this.nurseProgressNoteForm.controls.notes.at(-1).patchValue({
			patientUuid: currentIpdAdmission?.patient_uuid ?? currentIpdVisit?.patientIdUlid,
			nurseUuid: this.currentUser.idUlid,
			nurseName: `${this.currentUser.firstName ? this.currentUser.firstName : ""}${
				this.currentUser.lastName ? " " + this.currentUser.lastName : ""
			}`,
			hospitalUuid: currentIpdAdmission?.hospital_uuid,
			admissionNumber:
				currentIpdAdmission?.admission_no?.toString() ?? currentIpdVisit?.admissionNo?.toString() ?? null,
			progressNoteDate: formatLocalDateTime(this.viewDate, DAYJS_DATE_FORMAT)
		});
		this.nurseProgressNoteForm.controls.notes.at(-1).updateValueAndValidity();

		this._cdr.markForCheck();

		setTimeout(() => {
			this._nurseProgressNoteTableComponent.selectedIndex = this.nurseProgressNoteForm.controls.notes.length - 1;
			this.triggerNurseProgressNoteCardViewRefresh$.next();
		}, 0);
	}

	public addUpdateProgressNote(): void {
		if (this.nurseProgressNoteForm.invalid) {
			this.nurseProgressNoteForm.markAllAsTouched();
			this.triggerNurseProgressNoteCardViewRefresh$.next();
			this._utilityService.scrollToError();

			return;
		}

		const notes: IpdNurseProgressNotePayload[] =
			this.nurseProgressNoteForm.controls.notes?.controls
				.filter(element => element.dirty)
				.map(element => IpdNurseProgressNotePayload.mapFromFormModel(element.value)) ?? [];

		if (!notes.length) {
			const message = this._translocoService.translate("no_new_changes_found_message", {}, "ipd");
			this._utilityService.showSnackBarCloseLabel(message, "info");

			return;
		}

		this.isLoading = true;

		this._ipdProgressNoteWrapperService
			.addUpdateNurseProgressNote(notes)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = this._translocoService.translate("nurse_progress_note_update_successfully", {}, "ipd");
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

	protected onPrint(): void {
		this._matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: (filters: { id: number; language: number; languageName: string }) => {
					const currentIpdAdmission = this._IPDRequestStateService.currentIPDAdmission;
					const currentIpdVisit = this._IPDRequestStateService.currentIPDVisit;

					return this._ipdProgressNoteWrapperService.printNurseProgressNote(
						{
							print_th: filters.languageName === LanguageValueEnum.THAI,
							patient_id: currentIpdVisit?.patientId ?? currentIpdAdmission?.patient_id as string
						},
						currentIpdAdmission!.admission_no!.toString() ?? currentIpdVisit?.admissionNo!.toString()
					);
				},
				filters: {
					id: 0
				}
			}
		});
	}

	private _subscribeGetNurseProgressNoteList(): void {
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
					const filters: IIpdNurseProgressNoteFilters = {
						page_no: 1,
						page_size: 9999999,
						// nurse_uuid: this.currentUser.idUlid,
						admission_number: currentIpdAdmission!.admission_no!.toString() ?? currentIpdVisit?.admissionNo!.toString(),
						progress_note_date_range: {
							type: "exact",
							date: formatLocalDateTime(this.viewDate, DAYJS_DATE_FORMAT)
						}
					};

					return this._ipdProgressNoteWrapperService.getNurseProgressNotes(filters).pipe(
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
					this.nurseProgressNoteForm = new FormGroup(IpdNurseProgressNotesFormModel.mapFromViewModel(response));

					if (this._nurseProgressNoteTableComponent) {
						this._nurseProgressNoteTableComponent.selectedIndex = undefined;
					}

					const tempForm = this._formService.getInitialFormValue();
					this._formService.setInitialFormValue({
						...tempForm,
						nurseProgressNoteForm: this.nurseProgressNoteForm.getRawValue()
					});
				}
			});
	}
}
