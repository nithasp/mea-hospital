import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	standalone: true,
	selector: "app-delete-document-record",
	templateUrl: "./delete-document-record.component.html",
	styleUrls: ["./delete-document-record.component.scss"],
	imports: [CommonModule, TranslocoModule, ModalComponent, DialogComponent, ButtonComponent, IconComponent]
})
export class DeleteDocumentRecordComponent {
	constructor(
		private matDialogRef: MatDialogRef<DeleteDocumentRecordComponent>,
		private matDialog: MatDialog,
		@Inject(MAT_DIALOG_DATA)
		public data: {}
	) {}

	public closeDialog(value: string) {
		this.matDialogRef.close(value);
	}
}
