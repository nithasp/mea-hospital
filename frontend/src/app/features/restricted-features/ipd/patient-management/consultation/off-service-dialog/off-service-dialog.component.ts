import { Component } from "@angular/core";

@Component({
	selector: "app-off-service-dialog",
	templateUrl: "./off-service-dialog.component.html",
	styleUrls: ["./off-service-dialog.component.scss"]
})
export class OffServiceDialogComponent {
	isLoading: boolean = false;
	protected readonly alert = alert;
}
