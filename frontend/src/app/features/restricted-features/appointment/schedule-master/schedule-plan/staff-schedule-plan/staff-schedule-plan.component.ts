/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */
import { Component, OnInit } from "@angular/core";

@Component({
	selector: "app-staff-schedule-plan",
	templateUrl: "./staff-schedule-plan.component.html",
	styleUrls: ["./staff-schedule-plan.component.scss"]
})
export class StaffSchedulePlanComponent implements OnInit {
	// TODO: mock status
	status: any = "active";
	specialties: string[] = ["Orthopedic", "Neurology", "Cardiology", "Gastroenterology", "Dermatology"];
	Stations: string[] = ["Station A", "Station B", "Station C", "Station E", "Station F"];
	isLoading: any;
	isPageLoading: any;
	TypeHeader: boolean;

	staffStatus = [
		{ title: "Total Appointment", count: 10, icon: "date-range", bgColor: "#00A8FF" },
		{ title: "Confirmed Appointment", count: 6, icon: "check", bgColor: "#13C2C2" },
		{ title: "Canceled Appointment", count: 2, icon: "cancel", bgColor: "#EF4444" }
	];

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
