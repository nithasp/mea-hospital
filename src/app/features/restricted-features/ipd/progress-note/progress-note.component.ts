import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { Subject } from "rxjs";
import { DoctorProgressNoteComponent } from "./doctor-progress-note/doctor-progress-note.component";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { NurseProgressNoteComponent } from "./nurse-progress-note/nurse-progress-note.component";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { FormService } from "@shared/services/global-services/base/form.service";
import { TranslocoService } from "@jsverse/transloco";

@Component({
	selector: "app-progress-note",
	templateUrl: "./progress-note.component.html",
	styleUrls: ["./progress-note.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgressNoteComponent extends BaseComponent implements OnInit, AfterViewInit, IConfirmationGuard {
	@ViewChild("doctorProgreeNoteTabLabelTemplate") private _doctorProgreeNoteTabLabelTemplate: TemplateRef<any>;
	@ViewChild("doctorProgreeNoteTabContentTemplate") private _doctorProgreeNoteTabContentTemplate: TemplateRef<any>;
	@ViewChild(DoctorProgressNoteComponent) private _doctorProgressNoteComponent: DoctorProgressNoteComponent;
	@ViewChild("nurseProgreeNoteTabLabelTemplate") private _nurseProgreeNoteTabLabelTemplate: TemplateRef<any>;
	@ViewChild("nurseProgreeNoteTabContentTemplate") private _nurseProgreeNoteTabContentTemplate: TemplateRef<any>;
	@ViewChild(NurseProgressNoteComponent) private _nurseProgressNoteComponent: NurseProgressNoteComponent;

	public isSaved: boolean;
	public icon: string = "save";
	public title: string;
	public description: string = this._translocoService.translate("progress_note_save_changes_description", {}, "ipd");
	public saveButtonIcon: string = "save";

	protected tabs: ITab[] = [];
	protected onAddForm$: Subject<void> = new Subject();
	protected currentTab: TAB = TAB.DOCTOR_NOTE_TAB;

	protected readonly TAB = TAB;
	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly StaffTypeEnum = StaffTypeEnum;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _ipdRequestStateService: IPDRequestStateService,
		private _authenticationService: AuthenticationService,
		private _confirmationGuard: ConfirmationGuard,
		private _translocoService: TranslocoService,
		private _formService: FormService
	) {
		super();
		this._ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(config => {
			this.saveChanges();
		});

		this._confirmationGuard.component = this;
		this._formService.setInitialFormValue({
			doctorProgressNoteForm: {},
			nurseProgressNoteForm: {}
		});
	}

	ngOnInit() {}

	public hasChanges(): boolean {
		const mergedFormValue = {
			doctorProgressNoteForm: this._doctorProgressNoteComponent?.form()?.getRawValue() ?? {},
			nurseProgressNoteForm: this._nurseProgressNoteComponent?.form()?.getRawValue() ?? {}
		};

		return this._formService.justCompareValues(mergedFormValue);
	}

	public saveChanges(): void {
		if (this._doctorProgressNoteComponent?.form()?.dirty || this._doctorProgressNoteComponent?.form()?.invalid) {
			this._doctorProgressNoteComponent?.addUpdateProgressNote();
		}

		if (this._nurseProgressNoteComponent?.form()?.dirty || this._nurseProgressNoteComponent?.form()?.invalid) {
			this._nurseProgressNoteComponent?.addUpdateProgressNote();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.tabs = [
				{
					id: TAB.DOCTOR_NOTE_TAB,
					labelTemplate: this._doctorProgreeNoteTabLabelTemplate,
					contentTemplate: this._doctorProgreeNoteTabContentTemplate
				},
				{
					id: TAB.NURSE_NOTE_TAB,
					labelTemplate: this._nurseProgreeNoteTabLabelTemplate,
					contentTemplate: this._nurseProgreeNoteTabContentTemplate
				}
			];
			this._cdr.markForCheck();
		}, TABLE_LOAD_DELAY);
	}

	protected doctorNotesLength(): number {
		return this._doctorProgressNoteComponent?.formLength() ?? 0;
	}

	protected nurseNotesLength(): number {
		return this._nurseProgressNoteComponent?.formLength() ?? 0;
	}

	protected onAddNewNote(): void {
		switch (this.currentTab) {
			case TAB.DOCTOR_NOTE_TAB: {
				this._doctorProgressNoteComponent?.addBlankNote();
				break;
			}
			case TAB.NURSE_NOTE_TAB: {
				this._nurseProgressNoteComponent?.addBlankNote();
				break;
			}
		}
	}

	// protected onAddUpdateNotes(): void {
	// 	switch (this.currentTab) {
	// 		case TAB.DOCTOR_NOTE_TAB: {
	// 			this._doctorProgressNoteComponent?.addUpdateProgressNote();
	// 			break;
	// 		}
	// 		case TAB.NURSE_NOTE_TAB: {
	// 			this._nurseProgressNoteComponent?.addUpdateProgressNote();
	// 			break;
	// 		}
	// 	}
	// }

	protected tabChanges(event: ITab) {
		this.currentTab = event.id as TAB;
	}
}

enum TAB {
	DOCTOR_NOTE_TAB = "DOCTOR_NOTE_TAB",
	NURSE_NOTE_TAB = "NURSE_NOTE_TAB"
}
