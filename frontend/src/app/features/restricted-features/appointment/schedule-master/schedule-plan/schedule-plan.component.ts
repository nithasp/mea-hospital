/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */

import { Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-schedule-plan",
	templateUrl: "./schedule-plan.component.html",
	styleUrls: ["./schedule-plan.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointment" }]
})
export class SchedulePlanComponent implements OnInit {
	// TODO: mock status
	status: any = "active";
	specialties: string[] = ["Orthopedic", "Neurology", "Cardiology", "Gastroenterology", "Dermatology"];
	Stations: string[] = ["Station A", "Station B", "Station C", "Station E", "Station F"];
	isLoading: any;
	isPageLoading: any;
	TypeHeader: boolean;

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
