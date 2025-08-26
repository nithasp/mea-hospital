import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { DoctorNoteFormModel, ExaminationNoteForm } from "@shared/models/forms/examination-note.form";
import { DoctorNoteViewModel, ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-examination-doctor-note",
	templateUrl: "./examination-doctor-note.component.html",
	styleUrls: ["./examination-doctor-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationDoctorNoteComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() examinationNoteForm: FormGroup<ExaminationNoteForm>;
	@Input() examinationNoteDetail: ExaminationNoteViewModel;

	public shortcutEnum = ShortcutEnum;
	public loggedUserID: string;
	public isViewOnly: boolean = false;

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
		if (this.isLoggedUserHaveNotes || !this.docNoteArrayValues.length) {
			this.addNoteFormControl(this.loggedUserNotes);
		}
	}

	public get docNoteArrayValues() {
		return this.examinationNoteDetail?.doctor_note ?? [];
	}

	public get filteredDoctorNotes() {
		return this.docNoteArrayValues.filter(_row => _row.created_by !== this.loggedUserID);
	}

	public addNoteFormControl(value: DoctorNoteViewModel = {} as any) {
		const mappedData = DoctorNoteFormModel.mapFromViewModel({
			doctor_note_id: value.doctor_note_id ?? null,
			doctor_note: value.doctor_note ?? null
		} as any);
		this.doctorNoteFormArray.push(this.fb.group(mappedData));
	}

	public getFormGroupByIndex(index: number): FormGroup {
		return this.doctorNoteFormArray?.at(index) as FormGroup;
	}

	public getFormControlByIndex(index: number, controlName: string): FormControl {
		return this.doctorNoteFormArray?.at(index)?.get?.(controlName) as FormControl;
	}

	public get doctorNoteFormArray(): FormArray {
		return this.examinationNoteForm.get("doctor_note") as FormArray;
	}

	public get isLoggedUserHaveNotes() {
		return this.docNoteArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public get loggedUserNotes() {
		return this.docNoteArrayValues.find(_row => _row.created_by === this.loggedUserID);
	}

	public onDocNoteClick(note: string) {
		this.getFormControlByIndex(0, "doctor_note").setValue(note);
		this.examinationNoteForm.updateValueAndValidity();
	}
}
