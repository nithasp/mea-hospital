import { Component } from "@angular/core";

@Component({
	selector: "app-report-lab-result",
	templateUrl: "./report-lab-result.component.html",
	styleUrls: ["./report-lab-result.component.scss"]
})
export class ReportLabResultComponent {
	isLoading = false;
	compareMode = false;
	labItemName = "Blood Test";
	IsReprocess = false;
	historyDate = [
		{ title: "2021-09-01", value: "2021-09-01" },
		{ title: "2021-09-01", value: "12:00 PM" }
	];
}
