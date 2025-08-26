import { Component, Input, OnInit } from "@angular/core";
import { formatChipset } from "@shared/functions/utility.functions";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MatDialog } from "@angular/material/dialog";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { RadiologyAddNoteDialogComponent } from "../individual-order-tables/radiology-add-note-dialog/radiology-add-note-dialog.component";
import { PatientOrderNoteViewModel } from "@shared/models/view/patient-order-note.view";
import { FormControl } from "@angular/forms";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { finalize } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IndividualOrderStateService } from "../individual-order-tables/individual-order-state.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { PatientOrderNotePayload } from "@shared/models/payload/patient-order-note.payload";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-patient-order-note",
	templateUrl: "./patient-order-note.component.html",
	styleUrls: ["./patient-order-note.component.scss"]
})
export class PatientOrderNoteComponent extends BaseComponent implements OnInit {
	@Input() mode: "add" | "edit" = "add";
	@Input() module: string;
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

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		private individualOrderStateService: IndividualOrderStateService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
		this.isNoteLoading = true;
		this.noteFilter.order_module = this.module;
		this.noteFilter.visit_uuid = this.currentPatientVisit?.visitIdUlid;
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
				this.individualOrderStateService._isLabNoteChanged.pipe(this.pickUntil()).subscribe({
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
				this.individualOrderStateService._isRadiologyNoteChanged.pipe(this.pickUntil()).subscribe({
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
				this.individualOrderStateService._isServiceNoteChanged.pipe(this.pickUntil()).subscribe({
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
				this.individualOrderStateService._isSupplyNoteChanged.pipe(this.pickUntil()).subscribe({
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
			.subscribe(res => {
			});
	}

	public submitNote() {
    if(this.note.invalid) {
      this.note.markAllAsTouched();
      return;
    }
		this.isLoading = true;
		const payload = {
			visit_uuid: this.currentPatientVisit?.visitIdUlid,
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
