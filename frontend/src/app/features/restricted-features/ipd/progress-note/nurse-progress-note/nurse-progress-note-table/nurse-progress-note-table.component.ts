import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ViewChild
} from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { SearchShortcutV2Component } from "@shared/components/feature/search-shortcut-v2/search-shortcut-v2.component";
import { SearchShortcutV2Service } from "@shared/components/feature/search-shortcut-v2/shared/search-shortcut-v2.service";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IconComponent } from "@ui/icon/icon.component";
import { NurseProgressNoteTableHelper } from "./nurse-progress-note-table.helper";
import { FormGroup } from "@angular/forms";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { ExpansionPanelComponent } from "@ui/accordion/expansion-panel/expansion-panel.component";
import { Observable } from "rxjs";
import { BaseComponent } from "@shared/components/base/base.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { IIpdNurseProgressNotesForm } from "@shared/models/forms/ipd-nurse-progress-note.form";
import { IIpdNurseProgressNoteTemplateForm } from "@shared/models/forms/ipd-nurse-progress-note-template.form";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";

@Component({
	selector: "app-nurse-progress-note-table",
	templateUrl: "./nurse-progress-note-table.component.html",
	styleUrls: ["./nurse-progress-note-table.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		SearchShortcutV2Component,
		InputTextComponent,
		InputTextareaComponent,
		InputTimeComponent,
		ButtonComponent,
		IconComponent,
		IsEmptyPipe,
		CommonTimePipe,
		TableBaseComponent
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		NurseProgressNoteTableHelper,
		{
			provide: SearchShortcutV2Service,
			useExisting: NurseProgressNoteTableHelper
		}
	]
})
export class NurseProgressNoteTableComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) nurseProgressNoteForm: FormGroup<IIpdNurseProgressNotesForm>;
	@Input({ required: true }) triggerViewRefresh$: Observable<void>;
	@Output() onSelectTemplate: EventEmitter<SearchShortcutV2ViewModel> = new EventEmitter();
	@Output() onDeleteNote: EventEmitter<number> = new EventEmitter();

	@ViewChild(ExpansionPanelComponent) public expansionPanelComponent: ExpansionPanelComponent;

	public selectedIndex: number | undefined;

	protected progressNoteTemplateForm = this._doctorProgressNoteTableHelper.formCreate;

	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly StaffTypeEnum = StaffTypeEnum;

	constructor(
		private _doctorProgressNoteTableHelper: NurseProgressNoteTableHelper,
		private _cdr: ChangeDetectorRef,
		private _authenticationService: AuthenticationService
	) {
		super();
	}

	ngOnInit() {
		this.triggerViewRefresh$.pipe(this.pickUntil()).subscribe(() => {
			this._cdr.markForCheck();
		});
	}

	protected onEdit(index: number): void {
		this.selectedIndex = index;
	}

	protected onDelete(index: number): void {
		this.onDeleteNote.emit(index);
	}

	protected onTemplateClick(templateData: SearchShortcutV2ViewModel<IIpdNurseProgressNoteTemplateForm>): void {
		if (this.selectedIndex === undefined) return;

		this.nurseProgressNoteForm.controls.notes.at(this.selectedIndex!).patchValue({
			focus: templateData.formdGroup.value.focus,
			assessment: templateData.formdGroup.value.assessment,
			intervention: templateData.formdGroup.value.intervention,
			evaluation: templateData.formdGroup.value.evaluation
		});
		this.nurseProgressNoteForm.controls.notes.at(this.selectedIndex!).markAsDirty();
	}

  protected onUpdateAndApply(formValue: FormGroup<IIpdNurseProgressNoteTemplateForm>["value"]): void {
		if (this.selectedIndex === undefined) return;

		this.nurseProgressNoteForm.controls.notes.at(this.selectedIndex!).patchValue({
			focus: formValue.focus,
			assessment: formValue.assessment,
			intervention: formValue.intervention,
			evaluation: formValue.evaluation
		});
		this.nurseProgressNoteForm.controls.notes.at(this.selectedIndex!).markAsDirty();
	}
}
