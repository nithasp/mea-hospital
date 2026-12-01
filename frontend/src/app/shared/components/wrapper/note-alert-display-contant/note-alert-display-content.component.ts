import { finalize } from "rxjs/operators";

import { NgForOf, NgIf } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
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
	selector: "app-note-alert-display-content",
	templateUrl: "./note-alert-display-content.component.html",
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
	styleUrls: ["./note-alert-display-content.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class NoteAlertDisplayContentComponent extends BaseComponent implements OnInit, OnChanges {
	filters: ICommonFilters = {
		q: {
			filters: {
				patientIdUlid: this.personDetail?.idUlid,
				showInactiveNotes: false
			}
		}
	};
	isAcknowledge = true;

	constructor(
		private utilityService: UtilityService,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private noteAlertStateService: NoteAlertStateService
	) {
		super();
	}

	@Input() noteAlertData: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	@Input() noteAlerts: NoteAlertViewModel[] = [];
	@Input() showInActiveNotes: boolean = false;
	@Input() showAllNotes: boolean = false;
	@Input() isLoading = false;
	@Input() showAllowVisitRestriction = false;
	@Input() personDetail?: PatientViewModel;
	noteAlert: NoteAlertViewModel;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["showInActiveNotes"]) {
			this.showInActiveNotes = !!changes["showInActiveNotes"].currentValue;
			this.getNoteAlertList();
		}
		if (changes["showAllNotes"]) {
			this.showAllNotes = !!changes["showAllNotes"].currentValue;
			this.getNoteAlertList();
		}
	}

	ngOnInit() {
		this.filters = { q: { filters: { ...this.filters.q.filters, patientIdUlid: this.personDetail?.idUlid } } };
		this.getNoteAlertList();
		this.noteAlertStateService.noteAlertSave$.pipe(this.pickUntil()).subscribe({
			next: response => {
				if (response) {
					this.getNoteAlertList();
				}
			}
		});
	}

	onEditClicked(noteAlertViewModel: NoteAlertViewModel, index: number) {
		this.noteAlertStateService.noteAlertEditHandler$.next({ noteAlertViewModel, index });
	}

	onDeleteClicked(noteAlertViewModel: NoteAlertViewModel, index: number) {
		this.noteAlertStateService.noteAlertDeleteHandler$.next({ noteAlertViewModel, index });
		this.noteAlerts.splice(index, 1);
	}

	onNoteHistoryClick(noteAlertViewModel: NoteAlertViewModel) {
		this.noteAlertStateService.noteAlertHistoryHandler$.next({ noteAlertViewModel });
	}

	onAddNewNoteClick() {
		this.noteAlertStateService.noteAlertAddHandler$.next({
			personDetail: this.personDetail as PatientViewModel,
			showAllowVisitRestriction: this.showAllowVisitRestriction
		});
	}

	getNoteAlertList() {
		if (!this.personDetail?.idUlid) {
			return;
		}
		this.isLoading = true;
		this.filters = {
			q: {
				filters: {
					patientIdUlid: this.personDetail?.idUlid,
					showInactiveNotes: this.showInActiveNotes,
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
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onClickAcknowledged(noteAlert: NoteAlertViewModel) {
		this.isLoading = true;
		this.noteAlertWrapperService
			.patientAcknowledge(noteAlert.idUlid, { isAcknowledge: true })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: data => {
					this.noteAlert = data;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
