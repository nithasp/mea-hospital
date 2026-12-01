import { Component } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { ActiveTypeEnum } from "@shared/enums/active-types.enum";

@Component({
	selector: "app-holiday",
	templateUrl: "./holiday.component.html",
	styleUrls: ["./holiday.component.scss"]
})
export class HolidayComponent extends BaseComponent {
	listingTabs: ITabConfig<ActiveTypeEnum>[] = [
		{
			tabName: ActiveTypeEnum.ACTIVE,
			count: 0,
			icon: "history",
			path: "./patients"
		},
		{
			tabName: ActiveTypeEnum.INACTIVE,
			count: 0,
			icon: "history",
			path: "./appointment"
		}
	];
}
