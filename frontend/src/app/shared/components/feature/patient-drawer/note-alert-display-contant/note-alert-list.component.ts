import { finalize } from "rxjs/operators";

import { NgForOf, NgIf } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LineBreakPipe } from "@shared/pipes/line-break.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	standalone: true,
	selector: "app-note-alert-list",
	templateUrl: "./note-alert-list.component.html",
	imports: [
		ButtonComponent,
		CardComponent,
		ChipSetComponent,
		CommonDatePipe,
		IconComponent,
		IsEmptyPipe,
		LineBreakPipe,
		MatMenuModule,
		NgForOf,
		NgIf,
		PersonComponent,
		TranslocoModule,
		LoaderContentComponent
	],
	styleUrls: ["./note-alert-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class NoteAlertListComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() noteAlertData: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	@Input() noteAlerts: NoteAlertViewModel[] = [];
	@Input() showInActiveNotes: boolean = false;
	@Input() showAllNotes: boolean = false;
	@Input() isLoading = false;
	@Input() showAllowVisitRestriction = false;
	@Input() personDetail?: PatientViewModel | VisitViewModel;
	@Output() initiateForm = new EventEmitter<void>();
	filters: ICommonFilters = {
		q: {
			filters: {
				patientIdUlid: this.personDetail?.idUlid,
				showInactiveNotes: false
			}
		}
	};

	constructor(
		private utilityService: UtilityService,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private noteAlertStateService: NoteAlertStateService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["showInActiveNotes"]) {
			this.showInActiveNotes = !!changes["showInActiveNotes"].currentValue;
			this.getNoteAlertList();
		}
		if (changes["showAllNotes"]) {
			this.showAllNotes = !!changes["showAllNotes"].currentValue;
			this.getNoteAlertList();
		}
		if (!!changes["noteAlertData"]?.currentValue && !changes["noteAlertData"]?.firstChange) {
			this.getNoteAlertList();
		}
	}

	ngOnInit() {
		this.filters = { q: { filters: { ...this.filters.q.filters, patientIdUlid: this.personDetail?.idUlid } } };
		this.noteAlertStateService.noteAlertSave$.pipe(this.pickUntil()).subscribe({
			next: response => {
				if (response) {
					this.getNoteAlertList();
				}
			}
		});
	}

	onEditClicked(noteAlertViewModel: NoteAlertViewModel, index: number) {
		this.initiateForm.emit();
		this.noteAlertStateService.noteAlertEditHandler$.next({
			noteAlertViewModel,
			patientId: (this.noteAlertData?.personDetail?.idUlid as string) || (this.personDetail?.idUlid as string),
			index
		});
	}

	onDeleteClicked(noteAlertViewModel: NoteAlertViewModel, index: number) {
		this.noteAlertStateService.noteAlertDeleteHandler$.next({ noteAlertViewModel, index });
		this.noteAlerts.splice(index, 1);
	}

	onNoteHistoryClick(noteAlertViewModel: NoteAlertViewModel) {
		this.noteAlertStateService.noteAlertHistoryHandler$.next({ noteAlertViewModel });
	}

	onAddNewNoteClick() {
		this.initiateForm.emit();
		this.noteAlertStateService.noteAlertAddHandler$.next(true);
	}

	getNoteAlertList() {
		this.noteAlerts = [];
		if (!this.noteAlertData?.personDetail?.idUlid && !this.personDetail?.idUlid) {
			return;
		}
		this.isLoading = true;
		this.filters = {
			q: {
				filters: {
					patientIdUlid: this.noteAlertData?.personDetail?.idUlid || this.personDetail?.idUlid,
					patientVisitIdUlid: this.noteAlertData?.visitId || undefined,
					patientAppointmentIdUlid: this.noteAlertData?.appointmentId || undefined,
					showInactiveNotes: this.showInActiveNotes,
					onlyForVisit: !this.noteAlertData?.appointmentId && !this.noteAlertData?.visitId ? false : undefined,
					validityStartDt: this.showInActiveNotes ? undefined : getUTCStartOfDay(),
					validityEndDt: this.showInActiveNotes ? undefined : getUTCEndOfDay()
				},
				pageSize: this.showAllNotes ? DEFAULT_PAGE_SIZE : 5
			}
		};
		this.noteAlertWrapperService
			.getNoteAlertList(this.filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: data => {
					this.noteAlerts = data;
					this.getPatientNoteAlertCount();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getPatientNoteAlertCount() {
		if (!this.noteAlertData?.personDetail?.idUlid && !this.personDetail?.idUlid) {
			return;
		}
		this.noteAlertWrapperService
			.getNoteAlertCount(this.filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: count => {
					this.noteAlertStateService.noteAlertCountUpdate$.next({
						patientIdUlid: (this.noteAlertData?.personDetail?.idUlid || this.personDetail?.idUlid) as string,
						noteCount: count
					});
				}
			});
	}

	onClickAcknowledged(noteAlert: NoteAlertViewModel) {
		this.noteAlertWrapperService
			.patientAcknowledge(noteAlert.idUlid, { isAcknowledge:  noteAlert.isAcknowledge==true ? false : true })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
          this.getPatientNoteAlertCount();
					this.noteAlerts.map(item => {
						if (item.idUlid === data.idUlid) {
							item.isAcknowledge = data.isAcknowledge;
						}
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
