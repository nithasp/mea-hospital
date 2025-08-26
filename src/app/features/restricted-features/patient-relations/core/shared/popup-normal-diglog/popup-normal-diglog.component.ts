import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-popup-normal-diglog",
	templateUrl: "./popup-normal-diglog.component.html",
	styleUrls: ["./popup-normal-diglog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class PopupNormalDiglogComponent {
	constructor(public dialogRef: MatDialogRef<PopupNormalDiglogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

	onNoClick(): void {
		this.dialogRef.close();
	}

	onConfirmDelete(): void {
		this.dialogRef.close(true);
	}
}
