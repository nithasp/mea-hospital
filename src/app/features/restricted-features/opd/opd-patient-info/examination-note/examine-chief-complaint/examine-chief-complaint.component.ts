import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import {
	ChiefComplaintForm,
	ChiefComplaintFormModel,
	ExaminationNoteForm
} from "@shared/models/forms/examination-note.form";
import { ChiefComplaintViewModel, ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-examine-chief-complaint",
	templateUrl: "./examine-chief-complaint.component.html",
	styleUrls: ["./examine-chief-complaint.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExamineChiefComplaintComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() examinationNoteForm: FormGroup<ExaminationNoteForm>;
	@Input() examinationNoteDetail: ExaminationNoteViewModel;

	public shortcutEnum = ShortcutEnum;
	public loggedUserID: string;
	public isViewOnly = false;

	constructor(
		private authenticationService: AuthenticationService,
		public fb: FormBuilder,
		private activatedRoute: ActivatedRoute,
    private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isBillPaid) this.isViewOnly = true;
		});
		this.authenticationService.currentUser$.subscribe(res => {
			this.loggedUserID = res.idUlid;
		});
	}

	ngAfterViewInit(): void {
		if (this.isLoggedUserHaveComplaintNotes || !this.complaintNotesArrayValues.length) {
			this.addComplaintNoteFormControl(this.loggedUserComplaintNotes);
		}
	}

	public get complaintNotesArrayValues() {
		return this.examinationNoteDetail?.chief_complaint ?? [];
	}

	public get filteredComplaintNotes() {
		return this.complaintNotesArrayValues.filter(_row => _row.created_by !== this.loggedUserID);
	}

	public addComplaintNoteFormControl(value: ChiefComplaintViewModel = {} as any) {
		const mappedData = ChiefComplaintFormModel.mapFromViewModel({
			chief_complaint_id: value.chief_complaint_id ?? null,
			chief_complaint: value.chief_complaint ?? null,
			present_illness: value.present_illness ?? null
		} as any);
		this.complaintNoteFormArray.push(this.fb.group(mappedData));
	}

	public getComplaintFormGroupByIndex(index: number): FormGroup<ChiefComplaintForm> {
		return this.complaintNoteFormArray?.at(index) as FormGroup<ChiefComplaintForm>;
	}

	public getComplaintFormControlByIndex(index: number, controlName: string): FormControl {
		return this.complaintNoteFormArray?.at(index)?.get?.(controlName) as FormControl;
	}

	public get complaintNoteFormArray(): FormArray {
		return this.examinationNoteForm.get("chief_complaint") as FormArray;
	}

	public get isLoggedUserHaveComplaintNotes() {
		return this.complaintNotesArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public get loggedUserComplaintNotes() {
		return this.complaintNotesArrayValues.find(_row => _row.created_by === this.loggedUserID);
	}

	public onComplaintNoteClick(note: string, type: "CHIEF_COMPLAINT" | "PRESENT_ILLNESS") {
		type == "CHIEF_COMPLAINT"
			? this.getComplaintFormControlByIndex(0, "chief_complaint").setValue(note)
			: this.getComplaintFormControlByIndex(0, "present_illness").setValue(note);
		this.examinationNoteForm.updateValueAndValidity();
	}
}
