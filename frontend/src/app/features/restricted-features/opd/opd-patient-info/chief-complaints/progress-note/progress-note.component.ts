import { Observable, switchMap, tap } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { PmdNoteTypeEnum } from "@shared/enums/pmd-type.enum";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { ProgressNoteForm, ProgressNoteFormModel } from "@shared/models/forms/progress-note.form";
import { CommonNotePayload } from "@shared/models/payload/patient-data.payload";
import { ProgressNoteViewModel } from "@shared/models/view/chief-complaint.view";
import { CommonNoteView } from "@shared/models/view/nurse-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-progress-note",
	templateUrl: "./progress-note.component.html",
	styleUrls: ["./progress-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ProgressNoteComponent extends BaseComponent implements OnInit {
	@Input() progressNoteData: ProgressNoteViewModel;
	progressNoteForm: FormGroup<ProgressNoteForm>;
	progressNoteTypeId: number;
	currentPatientVisit: VisitViewModel;
	progressNoteView: CommonNoteView;
	currentStaffType: string = OpdStaffType.NURSE;
	opdStaffEnum = OpdStaffType;

	constructor(
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private OPDRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.currentPatientVisit = this.opdWrapperService.getCurrentVisit();
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
		this.initComponent();
		if (!isNullOrUndefined(this.progressNoteData))
			this.progressNoteForm.patchValue(ProgressNoteFormModel.mapFromViewModel(this.progressNoteData));
	}

	initComponent() {
		this.progressNoteForm = this.formBuilder.group(new ProgressNoteForm());
		this.getProgressNote();
	}

	getProgressNote() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PMD_NOTE_TYPE)
			.pipe(
				switchMap(response => {
					const doctorType = response.items.find(item => item.label === PmdNoteTypeEnum.PROGRESS_NOTE)?.idInt;
					this.progressNoteTypeId = doctorType as number;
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
						this.progressNoteForm.controls.progressNote.setValue(response[0]?.note as string);
						this.progressNoteView = response[0];
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	saveProgressNote(): Observable<CommonNoteView[]> {
		const progressNotePayload = {
			note: this.progressNoteForm.controls.progressNote.value as string,
			id: this.progressNoteView?.id,
			attachments: [],
			noteType: this.progressNoteTypeId
		} as CommonNotePayload;

		return this.opdWrapperService
			.addNote(this.currentPatientVisit.patientIdUlid, this.currentPatientVisit.visitIdUlid, progressNotePayload)
			.pipe(
				tap(response => {
					if (response) {
						this.progressNoteView = response[0];
					}
				})
			);
	}
}
