import { Component } from "@angular/core";
import { HealthRewardTabNameEnum } from "@shared/enums/health-promotion.enum";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";

import { RewardDeliveryHistoryListComponent } from "./reward-delivery-history-list/reward-delivery-history-list.component";
import { RewardDeliveryListComponent } from "./reward-delivery-list/reward-delivery-list.component";
import { RewardManagementListComponent } from "./reward-management-list/reward-management-list.component";

@Component({
	selector: "app-health-reward-list",
	templateUrl: "./health-reward-list.component.html",
	styleUrls: ["./health-reward-list.component.scss"]
})
export class HealthRewardListComponent {
	// @ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	// @ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;

	listingTabs: ITabConfig<HealthRewardTabNameEnum>[] = [
		{
			tabName: HealthRewardTabNameEnum.DELIVERY,
			count: 0,
			icon: "appointment",
			path: "./reward-delivery"
		},
		{
			tabName: HealthRewardTabNameEnum.HISTORY,
			count: 0,
			icon: "appointment",
			path: "./reward-delivery-history"
		},
		{
			tabName: HealthRewardTabNameEnum.MANAGEMENT,
			count: 0,
			icon: "appointment",
			path: "./reward-management"
		}
	];

	componentRef: RewardDeliveryListComponent | RewardDeliveryHistoryListComponent | RewardManagementListComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
