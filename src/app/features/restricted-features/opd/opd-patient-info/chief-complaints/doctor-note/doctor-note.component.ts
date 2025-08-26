import { Observable, switchMap, tap } from "rxjs";

import { Component, OnInit } from "@angular/core";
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
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-doctor-note",
	templateUrl: "./doctor-note.component.html",
	styleUrls: ["./doctor-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class DoctorNoteComponent extends BaseComponent implements OnInit {
	doctorNoteControl = new FormControl<string | null>(null);
	currentPatientVisit: VisitViewModel;
	doctorNoteTypeId: number;
	doctorNoteView: CommonNoteView;
	currentStaffType: string = OpdStaffType.NURSE;
	opdStaffEnum = OpdStaffType;
	editDoctorFlag = false;
	shortcutEnum = ShortcutEnum;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private OPDRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.currentPatientVisit = this.opdWrapperService.getCurrentVisit();
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
		this.getDoctorNote();
	}

	getDoctorNote() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PMD_NOTE_TYPE)
			.pipe(
				switchMap(response => {
					const doctorType = response.items.find(item => item.label === PmdNoteTypeEnum.DOCTOR_NOTE)?.idInt;
					this.doctorNoteTypeId = doctorType as number;
					return this.opdWrapperService.getNotesByType(
						this.currentPatientVisit.patientIdUlid,
						this.currentPatientVisit.visitIdUlid,
						doctorType as number
					);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.doctorNoteView = response[0];
						this.doctorNoteControl.setValue(this.doctorNoteView?.note);
						this.editDoctorFlag = !this.editDoctorFlag;
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	saveDoctorNote(): Observable<CommonNoteView[]> {
		const doctorNotePayload = {
			note: this.doctorNoteControl?.value as string,
			id: this.doctorNoteView?.id,
			attachments: [],
			noteType: this.doctorNoteTypeId
		} as CommonNotePayload;

		return this.opdWrapperService
			.addNote(this.currentPatientVisit.patientIdUlid, this.currentPatientVisit.visitIdUlid, doctorNotePayload)
			.pipe(
				tap(response => {
					if (response) {
						this.doctorNoteView = response[0];
					}
				})
			);
	}

	getDoctorNoteValue(): string | null {
		if (!this.doctorNoteControl.value) return null;
		return this.doctorNoteControl.value;
	}

	onShortcutNoteClick(note: string) {
		this.doctorNoteControl.setValue(note);
		this.editNoteFlag();
	}

	editNoteFlag() {
		this.editDoctorFlag = !this.editDoctorFlag;
	}
}
