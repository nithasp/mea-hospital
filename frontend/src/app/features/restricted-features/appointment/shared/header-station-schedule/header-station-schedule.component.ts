import { Component, Input } from "@angular/core";

@Component({
	selector: "app-header-station-schedule",
	templateUrl: "./header-station-schedule.component.html",
	styleUrls: ["./header-station-schedule.component.scss"]
})
export class HeaderStationScheduleComponent {
	@Input() status: boolean | undefined;
	@Input() labName: string = "Lab PRH 1";
	@Input() labId: string = "LBPRH000112";
	@Input() departments: string[] = [];

	getTooltipText(data: string[], maxItems: number): string {
		if (data.length > maxItems) {
			const remainingItems = data
				.slice(maxItems)
				.map(item => `- ${item}`)
				.join("\n");
			return remainingItems;
		}
		return "";
	}
}
