import { ChangeDetectionStrategy, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { IPurchaseTextDialogInput } from "./purchase-text-dialog-input";

@Component({
	selector: "app-purchase-text-dialog",
	templateUrl: "./purchase-text-dialog.component.html",
	styleUrls: ["./purchase-text-dialog.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchaseTextDialogComponent implements OnInit {
	constructor(@Inject(MAT_DIALOG_DATA) protected data: IPurchaseTextDialogInput) {}

	ngOnInit() {}
}
