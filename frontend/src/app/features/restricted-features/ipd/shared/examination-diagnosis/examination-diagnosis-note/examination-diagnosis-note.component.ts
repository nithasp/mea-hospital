import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

@Component({
	selector: "app-examination-diagnosis-note",
	templateUrl: "./examination-diagnosis-note.component.html",
	styleUrls: ["./examination-diagnosis-note.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, SearchShortcutComponent, UpdateAtInfoV2Component, InputTextareaComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationDiagnosisNoteComponent extends BaseComponent implements OnInit {
	@Input()
	public NoteControl = new FormControl<string | null>(null);

	public shortcutEnum = ShortcutEnum;
	currentPatientVisit: VisitViewModel;
	doctor_note: any;
	isEdit: boolean;

	constructor(public fb: FormBuilder) {
		super();
	}

	ngOnInit() {
		this.isEdit = true;
	}

	clickShortCut(data: any) {
		this.NoteControl.setValue(this.NoteControl.value + data, { emitEvent: true });
    this.NoteControl.markAsDirty();
	}
}
