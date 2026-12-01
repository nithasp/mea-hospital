import { SharedModule } from "src/app/features/restricted-features/patient-relations/core/shared/shared.module";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { TranslocoModule } from "@jsverse/transloco";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";

@Component({
	standalone: true,
	selector: "app-edit-document-record",
	templateUrl: "./edit-document-record.component.html",
	styleUrls: ["./edit-document-record.component.scss"],
	imports: [
		CommonModule,
		ModalComponent,
		DialogComponent,
		ButtonComponent,
		MatDialogModule,
		IconComponent,
		TranslocoModule,
		TextInfoComponent,
		SharedModule,
		InputTextComponent,
		InputTextareaComponent,
		InputDateComponent,
		SelectComponent,
		PageFiltersComponent,
		LoaderContentComponent
	]
})
export class EditDocumentRecordComponent {
	public isLoading = false;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private matDialogRef: MatDialogRef<EditDocumentRecordComponent>
	) {}
}
