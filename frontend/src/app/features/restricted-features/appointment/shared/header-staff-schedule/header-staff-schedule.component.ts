import { Component, Input } from "@angular/core";

@Component({
	selector: "app-header-staff-schedule",
	templateUrl: "./header-staff-schedule.component.html",
	styleUrls: ["./header-staff-schedule.component.scss"]
})
export class HeaderStaffScheduleComponent {
	@Input() profileImageSrc: string = "/assets/images/header-img-placeholder.png";
	@Input() status: boolean | undefined;
	@Input() doctorName: string = "Dr. Janett Shawn";
	@Input() staffId: string = "DR111101222111";
	@Input() specialties: string[] = [];
	@Input() stations: string[] = [];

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
