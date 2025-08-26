/* eslint-disable prettier/prettier */
import { Component } from "@angular/core";

@Component({
	selector: "app-equipment-schedule-plan",
	templateUrl: "./equipment-schedule-plan.component.html",
	styleUrls: ["./equipment-schedule-plan.component.scss"]
})
export class EquipmentSchedulePlanComponent {
	// TODO: mock status
	status: any = "active";
	locations: string[] = ["MCH - Peadeatric"];

	isLoading: any;
	isPageLoading: any;
	TypeHeader: boolean;

	equipmentStatus = [
		{ title: "Total Appointment", count: 4, icon: "date-range", bgColor: "#00A8FF" },
		{ title: "Confirmed Appointment", count: 3, icon: "check", bgColor: "#13C2C2" },
		{ title: "Canceled Appointment", count: 0, icon: "cancel", bgColor: "#EF4444" }
	];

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
