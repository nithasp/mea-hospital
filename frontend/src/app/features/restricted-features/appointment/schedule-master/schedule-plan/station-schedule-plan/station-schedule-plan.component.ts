/* eslint-disable prettier/prettier */
import { Component, OnInit } from "@angular/core";

@Component({
	selector: "app-station-schedule-plan",
	templateUrl: "./station-schedule-plan.component.html",
	styleUrls: ["./station-schedule-plan.component.scss"]
})
export class StationSchedulePlanComponent implements OnInit {
	status: any = "active";
	departments: string[] = ["Orthopedic"];
	isLoading: any;
	isPageLoading: any;
	TypeHeader: boolean;

	stationStatus = [
		{ title: "Total Appointment", count: 15, icon: "date-range", bgColor: "#00A8FF" },
		{ title: "Confirmed Appointment", count: 9, icon: "check", bgColor: "#13C2C2" },
		{ title: "Canceled Appointment", count: 1, icon: "cancel", bgColor: "#EF4444" }
	];

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {}

	getTooltipText(data: string[], maxItems: number): string {
		const remainingItems = data
			.slice(maxItems)
			.map(item => `• ${item}`)
			.join("\n");
		return data.length > maxItems ? remainingItems : "";
	}

	EditClick() {
		throw new Error("Method not implemented.");
	}
}
