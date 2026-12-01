import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { ExaminationNoteForm, NurseNoteFormModel } from "@shared/models/forms/examination-note.form";
import { ExaminationNoteViewModel, NurseNoteViewModel } from "@shared/models/view/examination-note.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-examin-nurse-note",
	templateUrl: "./examin-nurse-note.component.html",
	styleUrls: ["./examin-nurse-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminNurseNoteComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() examinationNoteForm: FormGroup<ExaminationNoteForm>;
	@Input() examinationNoteDetail: ExaminationNoteViewModel;

	public shortcutEnum = ShortcutEnum;
	public loggedUserID: string;
	public isViewOnly = false;

	constructor(
		private authenticationService: AuthenticationService,
		public fb: FormBuilder,
		private activatedRoute: ActivatedRoute,
    private opdRequestStateService: OPDRequestStateService,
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
		if (this.isLoggedUserHaveNotes || !this.nurseNoteArrayValues.length) {
			this.addNoteFormControl(this.loggedUserNotes);
		}
	}

	public get nurseNoteArrayValues() {
		return this.examinationNoteDetail?.nurse_note ?? [];
	}

	public get filteredNurseNotes() {
		return this.nurseNoteArrayValues.filter(_row => _row.created_by !== this.loggedUserID);
	}

	public addNoteFormControl(value: NurseNoteViewModel = {} as any) {
		const mappedData = NurseNoteFormModel.mapFromViewModel({
			nurse_note_id: value.nurse_note_id ?? null,
			nurse_note: value.nurse_note ?? null
		} as any);
		this.nurseNoteFormArray.push(this.fb.group(mappedData));
	}

	public getFormGroupByIndex(index: number): FormGroup {
		return this.nurseNoteFormArray?.at(index) as FormGroup;
	}

	public getFormControlByIndex(index: number, controlName: string): FormControl {
		return this.nurseNoteFormArray?.at(index)?.get?.(controlName) as FormControl;
	}

	public get nurseNoteFormArray(): FormArray {
		return this.examinationNoteForm.get("nurse_note") as FormArray;
	}

	public get isLoggedUserHaveNotes() {
		return this.nurseNoteArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public get loggedUserNotes() {
		return this.nurseNoteArrayValues.find(_row => _row.created_by === this.loggedUserID);
	}

	public onNurseNoteClick(note: string) {
		this.getFormControlByIndex(0, "nurse_note").setValue(note);
		this.examinationNoteForm.updateValueAndValidity();
	}
}
