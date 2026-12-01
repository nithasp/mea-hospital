import { forkJoin, tap } from "rxjs";
import { finalize } from "rxjs/operators";
import { DiagnosisComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/diagnosis/diagnosis.component";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { ChiefComplaintForm, ChiefComplaintFormDataModel } from "@shared/models/forms/chief-complaint.form";
import { ChiefComplaintPayload } from "@shared/models/payload/chief-complaint.payload";
import {
	ChiefComplaintViewModel,
	PatientExaminationDiagnosisViewModel
} from "@shared/models/view/chief-complaint.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ProgressNoteComponent } from "./progress-note/progress-note.component";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

//TODO: Visit ID implementation
//TODO: Latest updated by in all

@Component({
	selector: "app-chief-complaints",
	templateUrl: "./chief-complaints.component.html",
	styleUrls: ["./chief-complaints.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ChiefComplaintsComponent extends BaseComponent implements OnInit {
	lastUpdatedAt = getCurrentDateTime();
	@ViewChild("diagnosisComponent") diagnosisComponent: DiagnosisComponent;

	chiefComplaintForm: FormGroup<ChiefComplaintForm>;
	examinationData: PatientExaminationDiagnosisViewModel = {} as PatientExaminationDiagnosisViewModel;
	chiefComplaintAndPresentIllnessData: ChiefComplaintViewModel;
	@ViewChild("diagnosisComponentRef") diagnosisComponentRef: DiagnosisComponent;
	@ViewChild("progressNoteComponentRef") progressNoteComponentRef: ProgressNoteComponent;
	dischargeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Discharge",
			data: null
		},
		{
			id: 2,
			value: "Send to IPD",
			data: null
		},
		{
			id: 3,
			value: "Observe",
			data: null
		},
		{
			id: 4,
			value: "Death",
			data: null
		},
		{
			id: 5,
			value: "Refer",
			data: null
		},
		{
			id: 6,
			value: "Consult",
			data: null
		},
		{
			id: 7,
			value: "Tranfer",
			data: null
		}
	];
	visitId: string;
	currentStaffType: string = OpdStaffType.NURSE;
	opdStaffEnum = OpdStaffType;
	isSubmitting = false;

	shortcutEnum = ShortcutEnum;

	viewMode = "tab1";
	subViewMode = "subTab1";
	inputProgress = new FormControl(
		"A design system for enterprise-level products. Create an efficient and enjoyable work experience."
	);

	constructor(
		private formBuilder: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private OPDRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.visitId = this.opdWrapperService.getCurrentVisit()?.visitIdUlid;
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
		this.initComponent();
		this.getChiefComplaintAndPresentIllnessData();
	}

	getChiefComplaintAndPresentIllnessData() {
		this.opdWrapperService
			.getChiefComplaintAndPresentIllness(this.visitId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.chiefComplaintAndPresentIllnessData = response;
					this.chiefComplaintForm.patchValue(
						ChiefComplaintFormDataModel.mapFormViewModel(this.chiefComplaintAndPresentIllnessData)
					);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onSaveAll() {
		const doctorNote$ = this.diagnosisComponentRef.doctorNoteComponentRef.saveDoctorNote();
		const progressNote$ = this.progressNoteComponentRef.saveProgressNote();
		const diagnosis$ = this.diagnosisComponentRef.saveDiagnosis();
		const apis = [this.addChiefComplaintAndPresentIllness(), doctorNote$, progressNote$, diagnosis$];
		this.isSubmitting = true;
		forkJoin(apis)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: response => {
					this.diagnosisComponentRef.getDiagnosisData();
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("CC,PI,PE & Dx saved successfully", {}, "opd")
					);
				},
				error: error => this.utilityService.displayErrorSnackbar(error)
			});
	}

	addChiefComplaintAndPresentIllness() {
		const payload = ChiefComplaintPayload.mapForPayload(this.chiefComplaintForm.value as ChiefComplaintFormDataModel);
		return this.opdWrapperService.addChiefComplaintAndPresentIllness(this.visitId, payload).pipe(
			this.pickFirstOrUntil(),
			tap(response => {
				if (!response) return;
				this.chiefComplaintAndPresentIllnessData = response;
				this.chiefComplaintForm.patchValue(
					ChiefComplaintFormDataModel.mapFormViewModel(this.chiefComplaintAndPresentIllnessData)
				);
			})
		);
	}

	onShortcutNoteClick(note: string) {
		this.chiefComplaintForm.controls.chiefComplaint.setValue(note);
	}

	private initComponent() {
		this.chiefComplaintForm = this.formBuilder.group(new ChiefComplaintForm());
	}

	closeMenu() {}
}
