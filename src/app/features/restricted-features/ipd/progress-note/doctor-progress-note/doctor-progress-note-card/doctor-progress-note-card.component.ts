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
import { FormGroup } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SearchShortcutV2Component } from "@shared/components/feature/search-shortcut-v2/search-shortcut-v2.component";
import { IIpdDoctorProgressNoteForm } from "@shared/models/forms/ipd-doctor-progress-note.form";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ExpansionPanelComponent } from "@ui/accordion/expansion-panel/expansion-panel.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Observable } from "rxjs";
import { DoctorProgressNoteCardHelper } from "./doctor-progress-note-card.helper";
import { SearchShortcutV2Service } from "@shared/components/feature/search-shortcut-v2/shared/search-shortcut-v2.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IIpdDoctorProgressNoteTemplateForm } from "@shared/models/forms/ipd-doctor-progress-note-template.form";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";

@Component({
	selector: "app-doctor-progress-note-card",
	templateUrl: "./doctor-progress-note-card.component.html",
	styleUrls: ["./doctor-progress-note-card.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		AccordionModule,
		SearchShortcutV2Component,
		InputTextComponent,
		InputTextareaComponent,
		InputTimeComponent,
		ButtonComponent,
		IconComponent,
		IsEmptyPipe,
		CommonTimePipe
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		DoctorProgressNoteCardHelper,
		{
			provide: SearchShortcutV2Service,
			useExisting: DoctorProgressNoteCardHelper
		}
	]
})
export class DoctorProgressNoteCardComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) doctorProgressNoteForm: FormGroup<IIpdDoctorProgressNoteForm>;
	@Input({ required: true }) orderIndex: number;
	@Input({ required: true }) set selectedOrderIndex(value: number | undefined) {
		if (value === this.orderIndex) {
			this.isEditing = true;
		} else {
			this.isEditing = false;
		}
	}
	@Input({ required: true }) triggerViewRefresh$: Observable<void>;
	@Output() onSelectTemplate: EventEmitter<SearchShortcutV2ViewModel> = new EventEmitter();
	@Output() updateAndApply: EventEmitter<FormGroup<IIpdDoctorProgressNoteTemplateForm>["value"]> = new EventEmitter();
	@Output() onEditing: EventEmitter<number> = new EventEmitter();
	@Output() onDeleteNote: EventEmitter<void> = new EventEmitter();

	@ViewChild(ExpansionPanelComponent) public expansionPanelComponent: ExpansionPanelComponent;

	protected isEditing: boolean = false;
	protected progressNoteTemplateForm = this._doctorProgressNoteCardHelper.formCreate;

	protected readonly currentUser = this._authenticationService.currentUser;
	protected readonly StaffTypeEnum = StaffTypeEnum;

	constructor(
		private _doctorProgressNoteCardHelper: DoctorProgressNoteCardHelper,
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

	protected onEdit(): void {
		// this.isEditing = true;
		this.onEditing.emit(this.orderIndex);
	}

	protected onDelete(): void {
		this.onDeleteNote.emit();
	}

	protected onTemplateClick(templateData: SearchShortcutV2ViewModel) {
		this.onSelectTemplate.emit(templateData);
	}

	protected onUpdateAndApply(formValue: FormGroup<IIpdDoctorProgressNoteTemplateForm>["value"]): void {
		this.updateAndApply.emit(formValue);
	}
}
