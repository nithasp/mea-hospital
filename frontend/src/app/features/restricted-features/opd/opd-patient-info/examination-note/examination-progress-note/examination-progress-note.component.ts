import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { ExaminationNoteForm, ProgressNoteFormModel } from "@shared/models/forms/examination-note.form";
import { ExaminationNoteViewModel, ProgressNoteViewModel } from "@shared/models/view/examination-note.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-examination-progress-note",
	templateUrl: "./examination-progress-note.component.html",
	styleUrls: ["./examination-progress-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationProgressNoteComponent extends BaseComponent implements OnInit, AfterViewInit {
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
		if (this.isLoggedUserHaveNotes || !this.progressNoteArrayValues.length) {
			this.addNoteFormControl(this.loggedUserNotes);
		}
	}

	public get progressNoteArrayValues() {
		return this.examinationNoteDetail?.progress_note ?? [];
	}

	public get filteredProgressNotes() {
		return this.progressNoteArrayValues.filter(_row => _row.created_by !== this.loggedUserID);
	}

	public addNoteFormControl(value: ProgressNoteViewModel = {} as any) {
		const mappedData = ProgressNoteFormModel.mapFromViewModel({
			progress_note_id: value.progress_note_id ?? null,
			subjective: value.subjective ?? null,
			objective: value.objective ?? null,
			assessment: value.assessment ?? null,
			plan: value.plan ?? null
		} as any);
		this.progressNoteFormArray.push(this.fb.group(mappedData));
		this.examinationNoteForm.updateValueAndValidity();
	}

	public getFormGroupByIndex(index: number): FormGroup {
		return this.progressNoteFormArray?.at(index) as FormGroup;
	}

	public getFormControlByIndex(index: number, controlName: string): FormControl {
		return this.progressNoteFormArray?.at(index)?.get?.(controlName) as FormControl;
	}

	public get progressNoteFormArray(): FormArray {
		return this.examinationNoteForm.get("progress_note") as FormArray;
	}

	public get isLoggedUserHaveNotes() {
		return this.progressNoteArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public get loggedUserNotes() {
		return this.progressNoteArrayValues.find(_row => _row.created_by === this.loggedUserID);
	}
}
