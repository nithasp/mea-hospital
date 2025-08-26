import { Component, Inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-tab-change-confirmation-dialog",
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, ButtonComponent, IconComponent, MatDialogModule],
	templateUrl: "./tab-change-confirmation-dialog.component.html",
	styleUrls: ["./tab-change-confirmation-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class TabChangeConfirmationDialogComponent {
	constructor(
		private matDialogRef: MatDialogRef<TabChangeConfirmationDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			icon: string | undefined;
			title: string | undefined;
			description: string | undefined;
			saveButtonIcon: string | undefined;
		}
	) {}

	public confirmSave() {
		this.matDialogRef.close(true);
	}

	public close() {
		this.matDialogRef.close(false);
	}
}
