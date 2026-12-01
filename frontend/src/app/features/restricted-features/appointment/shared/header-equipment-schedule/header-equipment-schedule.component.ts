import { Component, Input } from "@angular/core";

@Component({
	selector: "app-header-equipment-schedule",
	templateUrl: "./header-equipment-schedule.component.html",
	styleUrls: ["./header-equipment-schedule.component.scss"]
})
export class HeaderEquipmentScheduleComponent {
	@Input() status: boolean | undefined;
	@Input() equipmentName: string = "HemoDializer";
	@Input() equipmentId: string = "HESTRERLDGG";
	@Input() locations: string[] = [];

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
