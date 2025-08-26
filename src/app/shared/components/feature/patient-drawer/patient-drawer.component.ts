import { of } from "rxjs";
import { PatientMedicalDetailsDialogComponent } from "src/app/features/restricted-features/opd/opd-patient/opd-patient-list/patient-medical-details-dialog/patient-medical-details-dialog.component";
import { VaccinationHistoryDialogComponent } from "src/app/features/restricted-features/opd/opd-patient/opd-patient-list/vaccination-history-dialog/vaccination-history-dialog.component";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, OnChanges, OnInit, SimpleChanges, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { NoteAlertListComponent } from "@shared/components/feature/patient-drawer/note-alert-display-contant/note-alert-list.component";
import { NoteAlertDrawerCardComponent } from "@shared/components/feature/patient-drawer/note-alert-form/note-alert-drawer-card/note-alert-drawer-card.component";
import { NoteAlertFormComponent } from "@shared/components/feature/patient-drawer/note-alert-form/note-alert-form.component";
import { PatientHistoryComponent } from "@shared/components/feature/patient-drawer/patient-history/patient-history.component";
import { PatientHealthStatusModule } from "@shared/components/feature/patient-health-status/patient-health-status.module";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { BlockTimelineComponent } from "@shared/components/wrapper/block-timeline/block-timeline.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { MODAL_WIDTH, TAB_LOAD_DELAY } from "@shared/constants/utility";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { LogViewModel } from "@shared/models/view/log.view";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LineBreakPipe } from "@shared/pipes/line-break.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { ExpansionPanelComponent } from "@ui/accordion/expansion-panel/expansion-panel.component";

@Component({
	selector: "app-patient-drawer",
	standalone: true,
	imports: [
		CommonModule,
		DrawerComponent,
		AccordionModule,
		TabComponent,
		TextInfoComponent,
		CardInnerComponent,
		TranslocoModule,
		ChipSetComponent,
		AvatarComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		InputSlideToggleComponent,
		SearchShortcutComponent,
		BlockInfoComponent,
		PatientHealthStatusModule,
		CardComponent,
		CommonDatePipe,
		IsEmptyPipe,
		LineBreakPipe,
		PersonComponent,
		NoteAlertComponent,
		LoaderContentComponent,
		FormActionWrapperComponent,
		InputCheckboxComponent,
		InputDateRangeComponent,
		InputTextareaComponent,
		MasterSelectComponent,
		NoteAlertDrawerCardComponent,
		SelectComponent,
		NoteAlertListComponent,
		BlockTimelineComponent,
		InputTextComponent,
		NoteAlertFormComponent,
		PatientHistoryComponent
	],
	templateUrl: "./patient-drawer.component.html",
	styleUrls: ["./patient-drawer.component.scss"],
	providers: [NoteAlertWrapperService, NoteAlertHttpService, { provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PatientDrawerComponent extends BaseComponent implements AfterViewInit, OnInit, OnChanges {
	@ViewChild("noteActionDrawer") noteActionDrawerComponent: DrawerComponent;
	@ViewChild("noteAlertFormComponent") noteAlertFormComponent: NoteAlertFormComponent;
	@ViewChild("drug") tab3TemplateRef: TemplateRef<any>;
	@ViewChild("food") tab4TemplateRef: TemplateRef<any>;
	@ViewChild("substance") tab5TemplateRef: TemplateRef<any>;
	@ViewChild("drawerComponentRef") drawerComponentRef: DrawerComponent;
	@ViewChild("noteHistoryDrawer") noteHistoryDrawerComponent: DrawerComponent;
	@ViewChild("allergyExpansion") allergyExpansion: ExpansionPanelComponent;
	@ViewChild("pregnancyExpansion") pregnancyExpansion: ExpansionPanelComponent;
	@ViewChild("pastHistoryExpansion") pastHistoryExpansion: ExpansionPanelComponent;

	isOPD = true;
	showFullHeight = false;
	selectedDrawerPanel: string | null;
	patientDetail: PatientViewModel | VisitViewModel;
	patientId: string;
	showAllowVisitRestriction: boolean;
	data: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	allergyTabs: ITab[] = [];
	noteAlertLogs: LogViewModel[] = [];
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
	noteAlertViewData: NoteAlertViewModel;
	isLoading = false;
	panelStatus = {
		isAllergyPanelClose: true,
		isPregnancyPanelClose: true,
		isPastHistoryPanelClose: true,
		isAlertNotesPanelClose: true,
		isChangeLogPanelClose: true
	};
	isClickedNoteAlertViewData = false;
	isNoteFormInitiate = false;
	patientDetailDrawerObject: { [key in PatientDetailDrawerEnum]: number } = {
		[PatientDetailDrawerEnum.ALLERGY]: 0,
		[PatientDetailDrawerEnum.PREGNANCY]: 1,
		[PatientDetailDrawerEnum.PAST_HISTORY]: 2,
		[PatientDetailDrawerEnum.FAMILY_HISTORY]: 3,
		[PatientDetailDrawerEnum.SURGERY_HISTORY]: 4,
		[PatientDetailDrawerEnum.VACCINATION]: 5,
		[PatientDetailDrawerEnum.ADDICTION]: 6,
		[PatientDetailDrawerEnum.NOTE_ALERT]: 7,
		[PatientDetailDrawerEnum.CHANGED_LOG]: 8
	};

	showAllergyEdit = false;
	showPregnancyEdit = false;
	showNoteAlertFilter = false;
	showAllNotesControl = new FormControl<boolean>(false);
	showInactiveControl = new FormControl<boolean>(false);
	reReload: boolean;
	editIndex: number;
	noteAlertDrawerData: NoteAlertDrawerData;

	constructor(
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private noteAlertStateService: NoteAlertStateService,
		private noteAlertWrapperService: NoteAlertWrapperService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["patientId"] && changes["patientId"].currentValue) {
			this.patientId = changes["patientId"]?.currentValue;
		}
	}

	ngOnInit(): void {
		this.toggleDrawer();
		this.handlerAlertNotesEvent();
		this.handleHistoryLog();
		this.addNoteClickHandler();
		this.editNoteClickHandler();
		this.getPatientLogInfo();
		this.handleNoteHistoryLogToggle();
		this.deleteNoteClickHandler();
	}

	handleHistoryLog() {
		this.noteAlertStateService.historyLogDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: data => {
				this.data = data;
				this.noteHistoryDrawerComponent.toggle();
			}
		});
	}

	handlerAlertNotesEvent() {
		this.noteAlertStateService.noteAlertDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: data => {
				this.toggleDrawer();
				this.noteAlertDrawerData = data;
				this.data = data;
				this.showFullHeight = data.showFullHeight;
				this.patientId = data.personDetail.idUlid;
				this.selectedDrawerPanel = data.selectedDrawerPanel;
				this.drawerComponentRef.toggle();
			}
		});
	}

	onDrawerComponentClose() {
		this.selectedDrawerPanel = null;
		this.closeAllExpansionPanel();
	}

	closeAllExpansionPanel() {
		this.allergyExpansion.close();
		this.pregnancyExpansion.close();
		this.pastHistoryExpansion.close();
	}

	private addNoteClickHandler() {
		this.noteAlertStateService.noteAlertAddHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				if (response) {
					this.editIndex = -1;
					this.noteActionDrawerComponent.toggle();
					setTimeout(() => {
						this.noteAlertFormComponent.onAddNewNoteClick(this.noteAlertDrawerData);
					}, 30);
				}
			}
		});
	}

	private editNoteClickHandler() {
		this.noteAlertStateService.noteAlertEditHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.editIndex = response.index;
				this.noteAlertFormComponent.onEditNote(response);
				this.noteActionDrawerComponent.toggle();
			}
		});
	}

	private deleteNoteClickHandler() {
		this.noteAlertStateService.noteAlertDeleteHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.noteAlertFormComponent.onDeleteNote(response);
				this.noteAlertStateService.noteAlertSave$.next(true);
			}
		});
	}

	private handleNoteHistoryLogToggle() {
		this.noteAlertStateService.noteAlertHistoryHandler$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.isClickedNoteAlertViewData = false;
				this.noteAlertViewData = response.noteAlertViewModel;
				this.noteHistoryDrawerComponent.toggle();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.allergyTabs = [
				{ label$: of("Drug"), contentTemplate: this.tab3TemplateRef },
				{ label$: of("Food"), contentTemplate: this.tab4TemplateRef },
				{ label$: of("Substance"), contentTemplate: this.tab5TemplateRef }
			];
		}, TAB_LOAD_DELAY);
	}

	toggleDrawer() {
		if (this.drawerComponentRef) {
			this.panelStatus = {
				isAllergyPanelClose: true,
				isPregnancyPanelClose: true,
				isPastHistoryPanelClose: true,
				isAlertNotesPanelClose: true,
				isChangeLogPanelClose: true
			};
		}
	}

	patientMedicalDetailModal(tabIndex: number, tabName: PatientDetailDrawerEnum, event?: any) {
		if (!this.patientId) {
			return;
		}
		tabIndex = this.patientDetailDrawerObject[tabName];
		this.matDialog
			.open(PatientMedicalDetailsDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					patientId: this.patientId,
          patientData: this.patientDetail,
					tabIndex,
					tabName,
          index: event?.index,
          data: event?.data,
				}
			})
			.afterClosed()
			.pipe(this.pickUntil())
			.subscribe({
				next: () => {
					this.reReload = !this.reReload;
				}
			});
	}

	vaccinationHistoryModal() {
		this.matDialog.open(VaccinationHistoryDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: { patientId: this.patientId }
		});
	}

	getPatientLogInfo() {
		if (!this.patientId && !this.patientDetail?.idUlid) {
			return;
		}

		this.noteAlertWrapperService
			.getPatientHistoryLogs(this.patientId || this.patientDetail?.idUlid)
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					this.noteAlertLogs = data.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	removeTab(tabName: PatientDetailDrawerEnum) {
		switch (tabName) {
			case PatientDetailDrawerEnum.ALLERGY:
				this.panelStatus.isAllergyPanelClose = false;
				break;
			case PatientDetailDrawerEnum.PREGNANCY:
				this.panelStatus.isPregnancyPanelClose = false;
				break;
			case PatientDetailDrawerEnum.PAST_HISTORY:
				this.panelStatus.isPastHistoryPanelClose = false;
				break;
			case PatientDetailDrawerEnum.NOTE_ALERT:
				this.panelStatus.isAlertNotesPanelClose = false;
				break;
			case PatientDetailDrawerEnum.CHANGED_LOG:
				this.panelStatus.isChangeLogPanelClose = false;
				break;
		}
	}

	isAllergyOpen(panel: boolean) {
		this.showAllergyEdit = panel;
	}

	isPregnancyOpen(panel: boolean) {
		this.showPregnancyEdit = panel;
	}

	isNoteAlertOpen(panel: boolean) {
		this.showNoteAlertFilter = panel;
	}

	openPatientNoteHistory() {
		if (!this.patientId) {
			return;
		}
		this.isClickedNoteAlertViewData = true;
		this.noteHistoryDrawerComponent.toggle();
	}

	closeNoteActionDrawer() {
		// this.noteAlertFormComponent.closeNoteActionDrawer();
		this.editIndex = -1;
		this.noteActionDrawerComponent.close();
		this.isClickedNoteAlertViewData = false;
	}

	onSaveAlertNote() {
		this.closeNoteActionDrawer();
		this.noteAlertStateService.noteAlertSave$.next(true);
	}

	onHistoryClosed() {
		this.noteHistoryDrawerComponent.close();
		this.isClickedNoteAlertViewData = false;
	}

	initiateNoteForm() {
		this.isNoteFormInitiate = true;
	}
}
