import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientOrderNoteForm } from "@shared/models/forms/patient-order-note.form";
import { FormService } from "@shared/services/global-services/base/form.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-radiology-add-note-dialog",
	templateUrl: "./radiology-add-note-dialog.component.html",
	styleUrls: ["./radiology-add-note-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, InputTextareaComponent, IconComponent, ButtonComponent, DialogComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class RadiologyAddNoteDialogComponent extends BaseComponent implements OnInit {
	public isLoading = false;
	public pageView: "list" | "form" = "list";
	public isEdit: boolean = false;
	public patientOrderNoteFormGroup: FormGroup<PatientOrderNoteForm>;
	// public initialFormValue: PatientOrderNoteViewModel = {
	// 	note: "Lorem ipsum"
	// };

	public notes: any = [
		{ note_content: "Lorem ipsum" },
		{ note_content: "Lorem ipsum dolor sit amet" },
		{ note_content: "Lorem ipsum" },
		{ note_content: "Lorem ipsum dolor sit amet" }
	];

	constructor(
		private matDialogRef: MatDialogRef<RadiologyAddNoteDialogComponent>,
		private fb: FormBuilder,
		private formService: FormService
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
	}

	public initializeForm() {
		this.patientOrderNoteFormGroup = this.fb.group<PatientOrderNoteForm>(new PatientOrderNoteForm());
		this.formService.setInitialFormValue(this.patientOrderNoteFormGroup.value);
	}

	public createShortcutForm(page: "list" | "form", edit: boolean) {
		this.isEdit = edit;
		this.pageView = page;
	}

	public submitNoteSummary() {
		this.patientOrderNoteFormGroup.markAllAsTouched();
		this.notes.push({
			note_content: this.patientOrderNoteFormGroup.controls.note.value
		});
		this.pageView = "list";
	}
}
