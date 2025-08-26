import { Observable, switchMap } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { PmdNoteTypeEnum } from "@shared/enums/pmd-type.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { CommonNotePayload } from "@shared/models/payload/patient-data.payload";
import { CommonNoteView } from "@shared/models/view/nurse-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-indication-note",
	templateUrl: "./indication-note.component.html",
	styleUrls: ["./indication-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class IndicationNoteComponent extends BaseComponent implements OnInit {
	@Input() visitDetail: VisitViewModel;
	@Input() currentStaffType: string = OpdStaffType.NURSE;
	@Input() noteEditorControl!: FormControl;
	@Input() noteLabel!: string;

	editNoteFlag = false;
	shortcutEnum = ShortcutEnum;
	opdStaffTypeEnum = OpdStaffType;
	nurseNoteDetails: CommonNoteView;

	nurseNoteTypeId: number;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit() {
		this.getNurseNote();
	}

	getNurseNote() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PMD_NOTE_TYPE)
			.pipe(
				switchMap(response => {
					const nurseType = response.items.find(item => item.label === PmdNoteTypeEnum.NURSE_NOTE)?.idInt;
					this.nurseNoteTypeId = nurseType as number;
					return this.opdWrapperService.getNotesByType(
						this.visitDetail?.patientIdUlid,
						this.visitDetail?.visitIdUlid,
						nurseType as number
					);
				})
			)
			.subscribe({
				next: response => {
					// Note: setting first index value as multiple support is given from backend, but it is not in UI
					this.nurseNoteDetails = response[0];
					// this.noteEditorControl.setValue(this.nurseNoteDetails?.note);
					if (this.noteEditorControl && this.nurseNoteDetails) {
						this.noteEditorControl.setValue(this.nurseNoteDetails.note);
					}

					this.resetEditNoteFlag();
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	saveNurseNote(): Observable<CommonNoteView[]> {
		const nurseNotePayload = {
			note: this.noteEditorControl?.value as string,
			id: this.nurseNoteDetails?.id,
			attachments: [],
			noteType: this.nurseNoteTypeId
		} as CommonNotePayload;

		return this.opdWrapperService.addNote(
			this.visitDetail.patientIdUlid,
			this.visitDetail.visitIdUlid,
			nurseNotePayload
		);
	}

	onShortcutNoteClick(note: string) {
		const noteWithoutHtml = note.replace(/<[^>]*>/g, "");
		const existingNote = this.noteEditorControl.getRawValue() || "";
		const shortcutNote = existingNote + (existingNote ? " " : "") + noteWithoutHtml;

		this.noteEditorControl.setValue(shortcutNote);
		this.resetEditNoteFlag();
	}

	resetEditNoteFlag() {
		this.editNoteFlag = !this.editNoteFlag;
	}
}
