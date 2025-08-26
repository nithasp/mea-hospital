/* eslint-disable prettier/prettier */
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-popup-dialog",
	templateUrl: "./popup-dialog.component.html",
	styleUrls: ["./popup-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class PopupDialogComponent {
	constructor(public dialogRef: MatDialogRef<PopupDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

	onNoClick(): void {
		this.dialogRef.close();
	}

	onConfirmDelete(): void {
		this.dialogRef.close(true);
	}
}
