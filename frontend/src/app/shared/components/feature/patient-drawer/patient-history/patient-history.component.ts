import { debounceTime, distinctUntilChanged, EMPTY, Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { NgIf, NgTemplateOutlet } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BlockTimelineComponent } from "@shared/components/wrapper/block-timeline/block-timeline.component";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { LogViewModel } from "@shared/models/view/log.view";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	standalone: true,
	selector: "app-patient-history",
	templateUrl: "./patient-history.component.html",
	styleUrls: ["./patient-history.component.scss"],
	imports: [
		InputTextComponent,
		ButtonComponent,
		IconComponent,
		BlockTimelineComponent,
		TranslocoModule,
		DrawerComponent,
		LoaderContentComponent,
		NgIf,
		NgTemplateOutlet
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PatientHistoryComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("noteHistoryDrawer") noteHistoryDrawerComponent: DrawerComponent;
	@Input() patientHistory: LogViewModel[] = [];
	@Input() patientId: string;
	@Input() patientAllNoteHistory: boolean = false;
	@Input() historyType: string;
	@Input() data: NoteAlertDrawerData | HistoryLogDrawer | null = null;
	@Input() noteAlertViewData: NoteAlertViewModel;
	searchControl = new FormControl<string | null>(null);
	noteAlertLogs: Array<LogViewModel>;
	isHistoryLoading: boolean;
	patientLogId: string;
	isLoading: boolean;
	filter: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			orSearches: {}
		},
		page: 1
	};

	constructor(private noteAlertWrapperService: NoteAlertWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		this.noteAlertLogs = [];
		if (changes && !changes["noteAlertViewData"]?.firstChange) {
			if (changes["noteAlertViewData"]) {
				this.showNoteAlertHistory(this.noteAlertViewData?.idUlid as string);
			}
		}

		if (changes && !changes["data"]?.firstChange) {
			if (changes["data"]) {
				this.searchControl.reset();
				this.showNoteAlertHistory(null);
			}
		}

		if (changes && !changes["patientAllNoteHistory"]?.firstChange) {
			if (changes["patientAllNoteHistory"]?.currentValue) {
				this.searchControl.reset();
				this.getPatientAllNoteHistory();
			}
		}
	}

	ngOnInit() {
		this.handleValueChange();
		if (this.patientAllNoteHistory) {
			this.getPatientAllNoteHistory();
		}
	}

	handleValueChange() {
		this.searchControl.valueChanges
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe({
				next: response => {
					/*if (!trimSpaces(response as string)) {
						return;
					}*/
					if (this.patientAllNoteHistory) {
						this.getPatientAllNoteHistory(response as string);
					} else {
						this.searchHistoryLog(response as string);
					}
				}
			});
	}

	getPatientAllNoteHistory(search?: string) {
		if (!this.patientId) {
			return;
		}
		this.filter = {
			q: {
				orSearches: { note: search as string, userName: search as string }
			}
		};
		this.isHistoryLoading = true;
		this.noteAlertWrapperService
			.getPatientAllNoteHistory(this.patientId, this.filter)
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

	searchHistoryLog(search?: string) {
		this.isHistoryLoading = true;
		this.getHistoryLogObs(search)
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

	getHistoryLogObs(search?: string) {
		switch ((this.data as HistoryLogDrawer)?.historyType) {
			case HistoryLogEnum.MERGE_PATIENT:
				this.filter.q = {
					...this.filter.q,
					orSearches: {
						patientId: search || null,
						mainPatientName: search || null,
						subPatientName: search || null,
						recordedBy: search || null,
						oldValue: search || null,
						newValue: search || null
					}
				};
				return this.noteAlertWrapperService.getMergePatientLogs(
					(this.data as HistoryLogDrawer).organizationId,
					this.data?.personId as string,
					this.filter
				);
			case HistoryLogEnum.PATIENT_INFO:
				this.filter.q = {
					orSearches: {
						patientId: search || null,
						patientName: search || null,
						changedBy: search || null,
						oldValue: search || null,
						newValue: search || null
					}
				};
				return this.noteAlertWrapperService.getPatientHistoryLogs(this.data?.personId as string, this.filter);
			default:
				return EMPTY;
		}
	}
}
