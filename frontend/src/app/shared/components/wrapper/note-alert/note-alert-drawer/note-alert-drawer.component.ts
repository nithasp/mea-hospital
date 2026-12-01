import { debounceTime, distinctUntilChanged, EMPTY, Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { NoteAlertListComponent } from "@shared/components/feature/patient-drawer/note-alert-display-contant/note-alert-list.component";
import { NoteAlertDrawerCardComponent } from "@shared/components/feature/patient-drawer/note-alert-form/note-alert-drawer-card/note-alert-drawer-card.component";
import { NoteAlertFormComponent } from "@shared/components/feature/patient-drawer/note-alert-form/note-alert-form.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { BlockTimelineComponent } from "@shared/components/wrapper/block-timeline/block-timeline.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { NoteAlertFormDataModel } from "@shared/models/forms/note-alert.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { LogViewModel } from "@shared/models/view/log.view";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LineBreakPipe } from "@shared/pipes/line-break.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-note-alert-drawer",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DrawerComponent,
		PersonComponent,
		NameTranslationPipe,
		IsEmptyPipe,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		CommonDatePipe,
		MatMenuModule,
		InputTextareaComponent,
		SelectComponent,
		MasterSelectComponent,
		InputDateComponent,
		InputCheckboxComponent,
		BlockTimelineComponent,
		CardComponent,
		ChipSetComponent,
		InputDateRangeComponent,
		TextBadgeComponent,
		InputRadioComponent,
		LineBreakPipe,
		SearchShortcutComponent,
		FormActionWrapperComponent,
		NoteAlertDrawerCardComponent,
		NoteAlertListComponent,
		NoteAlertFormComponent,
		InputTextComponent
	],
	providers: [
		NoteAlertHttpService,
		NoteAlertWrapperService,
		DepartmentHttpService,
		DepartmentWrapperService,
		NurseStationWrapperService,
		NurseStationHttpService,
		ClinicHttpService,
		HospitalHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		{ provide: TRANSLOCO_SCOPE, useValue: "shared" }
	],
	templateUrl: "./note-alert-drawer.component.html",
	styleUrls: ["./note-alert-drawer.component.scss"]
})
export class NoteAlertDrawerComponent extends BaseComponent implements OnInit {
	@ViewChild("noteAlertListDrawer") noteAlertListDrawerComponent: DrawerComponent;
	@ViewChild("noteActionDrawer") noteActionDrawerComponent: DrawerComponent;
	@ViewChild("noteHistoryDrawer") noteHistoryDrawerComponent: DrawerComponent;
	@ViewChild("noteAlertFormComponent") noteAlertFormComponent: NoteAlertFormComponent;

	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedNoteAlert: NoteAlertFormDataModel[] | undefined = [];
	notificationCount = 0;
	isLoading = false;
	isHistoryLoading = false;
	data: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	noteAlerts: NoteAlertViewModel[] = [];
	noteAlertLogs: LogViewModel[] = [];
	editIndex = -1;
	searchControl = new FormControl<string>("");
	patientLogId: string;
	showAllowVisitRestriction: boolean;

	constructor(
		private noteAlertStateService: NoteAlertStateService,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	filter: ICommonFilters;

	ngOnInit() {
		this.handleDrawerToggle();
		this.handleHistoryLogToggle();
		this.handleNoteAlertActions();
		this.searchControl.valueChanges
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe({
				next: response => {
					this.filter = {
						q: {
							orSearches: { note: response as string, userName: response as string }
						}
					};
					this.searchHistoryLog();
				}
			});
	}

	searchHistoryLog() {
		this.isHistoryLoading = true;
		this.noteAlertWrapperService
			.getNoteAlertLogs(this.patientLogId as string, this.filter)
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isHistoryLoading = false;
				})
			)
			.subscribe({
				next: data => {
					this.noteAlertLogs = data.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	handleDrawerToggle() {
		/*		this.noteAlertStateService.noteAlertDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: data => {
				this.isLoading = true;
				this.showAllowVisitRestriction = data.showAllowVisitRestriction;
				this.noteAlertListDrawerComponent.toggle();
				this.data = data;
				this.getNoteAlertList();
				this.getPatientNoteAlertCount();
			}
		});*/
	}

	handleHistoryLogToggle() {
		this.noteAlertStateService.historyLogDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: data => {
				this.isLoading = true;
				this.noteHistoryDrawerComponent.toggle();
				this.data = data;
				this.showNoteAlertHistory(null);
			}
		});
	}

	getNoteAlertList() {
		if (!this.data?.personDetail?.idUlid || !this.data?.personId) {
			return;
		}
		this.isLoading = true;
		const filters: ICommonFilters = this.getFilters();
		this.noteAlertWrapperService
			.getNoteAlertList(filters)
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

	getPatientNoteAlertCount() {
		if (!this.data?.personDetail?.idUlid || !this.data?.personId) {
			return;
		}
		const filters: ICommonFilters = this.getFilters();
		this.noteAlertWrapperService
			.getNoteAlertCount(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: count => {
					this.notificationCount = count;
					this.noteAlertStateService.noteAlertCountUpdate$.next({
						patientIdUlid: this.data?.personDetail?.idUlid as string,
						noteCount: this.notificationCount
					});
				}
			});
	}

	drawerClosedHandler() {
		this.notificationCount = 0;
		this.noteAlertFormComponent.drawerClosedHandler();
	}

	onAddNewNoteClick(patientData: PatientViewModel) {
		// this.noteActionDrawerComponent.toggle();
		// this.noteAlertFormComponent.onAddNewNoteClick(patientData);
	}

	onEditNoteClick(data: { noteAlertViewModel: NoteAlertViewModel; patientId: string; index: number }) {
		this.noteAlertFormComponent.onEditNote(data);
		this.noteActionDrawerComponent.toggle();
	}

	/*onDeleteNoteClick(data: { noteAlertViewModel: NoteAlertViewModel; index: number }) {
		this.noteAlertFormComponent.onDeleteNote(data);
		this.getNoteAlertList();
		this.getPatientNoteAlertCount();
	}*/

	closeNoteActionDrawer() {
		// this.noteAlertFormComponent.closeNoteActionDrawer();
		// this.noteActionDrawerComponent.close();
	}

	onSaveAlertNote() {
		// this.closeNoteActionDrawer();
		// this.noteAlertStateService.noteAlertSave$.next(true);
		// this.getNoteAlertList();
		// this.getPatientNoteAlertCount();
	}

	showNoteAlertHistory(id: string | null) {
		this.isHistoryLoading = true;
		this.patientLogId = id as string;
		const obs$: Observable<IPageableData<LogViewModel>> = (id as string)
			? this.noteAlertWrapperService.getNoteAlertLogs(id as string)
			: this.getHistoryLogObs();
		obs$
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isHistoryLoading = false;
				})
			)
			.subscribe({
				next: data => {
					this.noteAlertLogs = data.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getHistoryLogObs() {
		switch ((this.data as HistoryLogDrawer)?.historyType) {
			case HistoryLogEnum.MERGE_PATIENT:
				return this.noteAlertWrapperService.getMergePatientLogs(
					(this.data as HistoryLogDrawer).organizationId,
					this.data?.personId as string
				);
			case HistoryLogEnum.PATIENT_INFO:
				return this.noteAlertWrapperService.getPatientHistoryLogs(this.data?.personId as string);
			default:
				return EMPTY;
		}
	}

	onNoteHistoryClick(data: { noteAlertViewModel: NoteAlertViewModel }) {
		this.noteHistoryDrawerComponent.toggle();
		this.searchControl.reset();
		this.showNoteAlertHistory(data.noteAlertViewModel.idUlid as string);
	}

	private getFilters(): ICommonFilters {
		return {
			q: {
				filters: {
					patientIdUlid: this.data?.personDetail?.idUlid || this.data?.personId,
					currentOAId: this.data?.currentOAId,
					showInactiveNotes: false,
					patientAppointmentIdUlid: (!this.data?.isCheckedInTab && this.data?.appointmentId) || null,
					patientVisitIdUlid: this.data?.visitId || null,
					validityStartDt: getUTCStartOfDay(),
					validityEndDt: getUTCEndOfDay()
				}
			}
		};
	}

	private handleNoteAlertActions() {
		this.addNoteClickHandler();
		this.editNoteClickHandler();
		this.deleteNoteClickHandler();
		this.noteHistoryClickHandler();
	}

	private addNoteClickHandler() {
		// this.noteAlertStateService.noteAlertAddHandler$.pipe(this.pickUntil()).subscribe({
		// 	next: response => {
		// 		this.showAllowVisitRestriction = response.showAllowVisitRestriction;
		// 		this.onAddNewNoteClick(response.personDetail);
		// 	}
		// });
	}

	private editNoteClickHandler() {
		/*this.noteAlertStateService.noteAlertEditHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.onEditNoteClick(response);
			}
		});*/
	}

	private deleteNoteClickHandler() {
		/*this.noteAlertStateService.noteAlertDeleteHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.onDeleteNoteClick(response);
			}
		});*/
	}

	private noteHistoryClickHandler() {
		/*	this.noteAlertStateService.noteAlertHistoryHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.onNoteHistoryClick(response);
			}
		});*/
	}
}
