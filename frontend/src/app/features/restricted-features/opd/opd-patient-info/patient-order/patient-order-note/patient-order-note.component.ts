import { finalize, merge } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { formatChipset } from "@shared/functions/utility.functions";
import { PatientOrderNotePayload } from "@shared/models/payload/patient-order-note.payload";
import { PatientOrderNoteViewModel } from "@shared/models/view/patient-order-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { IndividualOrderStateService } from "../individual-order-tables/individual-order-state.service";
import { RadiologyAddNoteDialogComponent } from "../individual-order-tables/radiology-add-note-dialog/radiology-add-note-dialog.component";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";

@Component({
	selector: "app-patient-order-note",
	templateUrl: "./patient-order-note.component.html",
	styleUrls: ["./patient-order-note.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		PopoverModule,
		ButtonComponent,
		IconComponent,
		SearchShortcutComponent,
		InputCheckboxComponent,
		InputTextareaComponent,
		IsEmptyPipe
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientOrderNoteComponent extends BaseComponent implements OnInit {
	@Input() mode: "add" | "edit" = "add";
	@Input() module: string;
	@Input() componentFrom: string = "";

	public isNoteCreated: boolean = false;
	public isNoteLoading: boolean = false;
	public hasNoteData: boolean = false;
	public noteData: PatientOrderNoteViewModel;
	public currentPatientVisit: VisitViewModel;
	public isPopoverOpen: boolean = false;
	public isNoteViewed: boolean = false;
	public isLoading: boolean = false;
	public note = new FormControl("");
	public is_active: number = 1;
	public listRadio: IRadio[];
	public shortcutEnum = ShortcutEnum;
	public noteFilter: {
		order_module: string;
		note_id?: number;
		visit_uuid?: string;
	} = { order_module: "", visit_uuid: "" };
	private currentRoute: string;
	public isViewOnly: boolean = false;

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		private individualOrderStateService: IndividualOrderStateService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.currentRoute = this.router.routerState.snapshot.url;
		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.iniatePage();
				}
				if (res?.isBillPaid) this.isViewOnly = true;
			});
		this.isNoteLoading = true;
	}

	private iniatePage() {
		this.noteFilter.order_module = this.module;
		this.noteFilter.visit_uuid = this.currentPatientVisit.visitIdUlid;
		this.getModuleNote();
		this.getNoteState();
	}

	public formatChildItem(row: string[]) {
		return formatChipset(row.map((item: any) => item.note) ?? []);
	}

	public openAddNotePopover() {
		this.isPopoverOpen = true;
	}

	public getModuleNote() {
		this.patientOrderWrapperService
			.getPatientOrderNoteList(this.noteFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isNoteLoading = false))
			)
			.subscribe({
				next: res => {
					let placedOrderNoteList = res.content ?? [];
					if (placedOrderNoteList && placedOrderNoteList.length) {
						this.noteData = placedOrderNoteList[0];
						this.note.setValue(this.noteData?.note ? this.noteData?.note.trim() : "");
						this.isNoteCreated = !!this.note.value;
						this.hasNoteData = !!this.note.value;
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public getNoteState() {
		/* This block to bind value to both new patient and patient order list not value, if change anyone */
		switch (this.module) {
			case "lab":
				this.individualOrderStateService._isLabNoteChanged.subscribe({
					next: res => {
						if (res && res.note) {
							this.note.patchValue(res.note);
							this.isNoteCreated = true;
						}
						this.getModuleNote();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
				break;
			case "radiology":
				this.individualOrderStateService._isRadiologyNoteChanged.subscribe({
					next: res => {
						if (res && res.note) {
							this.note.patchValue(res.note);
							this.isNoteCreated = true;
						}
						this.getModuleNote();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
				break;
			case "procedure_service":
				this.individualOrderStateService._isServiceNoteChanged.subscribe({
					next: res => {
						if (res && res.note) {
							this.note.patchValue(res.note);
							this.isNoteCreated = true;
						}
						this.getModuleNote();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
				break;
			case "supply":
				this.individualOrderStateService._isSupplyNoteChanged.subscribe({
					next: res => {
						if (res && res.note) {
							this.note.patchValue(res.note);
							this.isNoteCreated = true;
						}
						this.getModuleNote();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
				break;
			default:
				break;
		}
	}

	public viewNote() {
		this.isNoteCreated = true;
		this.isNoteViewed = true;
		this.isPopoverOpen = true;
	}

	public cancelNote() {
		this.isPopoverOpen = false;
		this.noteData ? this.note.patchValue(this.noteData.note) : this.note.reset();
		this.isNoteCreated = true;
	}

	public editNote() {
		this.isNoteCreated = false;
		this.isNoteViewed = false;
		this.note.patchValue(this.noteData.note);
	}

	public openManagePopup() {
		this.isPopoverOpen = false;
		const dialogRef = this.matDialog
			.open(RadiologyAddNoteDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: "Manage Notes"
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {});
	}

	public submitNote() {
		if (this.note.invalid || this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.note.markAllAsTouched();
			return;
		}
		this.isLoading = true;
		const payload = {
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			note: this.note.value,
			order_module: this.module,
			is_active: this.is_active
		};

		if (this.noteData) {
			this.updateNote(payload);
		} else {
			this.createNote(payload);
		}
	}

	public createNote(payload: PatientOrderNotePayload) {
		this.patientOrderWrapperService
			.createPatientOrderNote(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.isPopoverOpen = false;
					const successMessage = this.translocoService.translate("note_created_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.getModuleNote();
					this.individualOrderStateService.setModuleNote({ module: this.module, note: payload.note });
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public updateNote(payload: PatientOrderNotePayload) {
		this.patientOrderWrapperService
			.updatePatientOrderNote(this.noteData.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.isPopoverOpen = false;
					const successMessage = this.translocoService.translate("note_updated_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.getModuleNote();
					this.individualOrderStateService.setModuleNote({ module: this.module, note: payload.note });
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	onShortcutNoteClick(note: string) {
		this.note.setValue(note);
	}
}
