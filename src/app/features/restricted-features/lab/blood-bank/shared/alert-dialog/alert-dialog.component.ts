import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { LabBloodReservedViewModel } from "@shared/models/view/lab-blood-reserved.view";

@Component({
	selector: "app-alert-dialog",
	templateUrl: "./alert-dialog.component.html",
	styleUrls: ["./alert-dialog.component.scss"]
})
export class AlertDialogComponent implements OnInit {
	public isLoading = false;
	public updated_at: string = "";
	public updated_by: string = "";
	public reservedBloodStock: LabBloodReservedViewModel = {} as any;

	constructor(
		private matDialogRef: MatDialogRef<AlertDialogComponent>,
		@Inject(MAT_DIALOG_DATA) public data: { reservedBloodStock: LabBloodReservedViewModel }
	) {}

	ngOnInit() {
		this.reservedBloodStock = this.data?.reservedBloodStock ?? {};
		this.updated_at = this.reservedBloodStock.updated_at
			? formatLocalDateTime(this.reservedBloodStock.updated_at, "DD-MM-YYYY, hh:mm a")
			: "";
		this.updated_by = this.reservedBloodStock.updated_by_name ?? "";
	}

	public onClose(result: boolean | LabBloodReservedViewModel = false) {
		this.matDialogRef.close(result);
	}
}
