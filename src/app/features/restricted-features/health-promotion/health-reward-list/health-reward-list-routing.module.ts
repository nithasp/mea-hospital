import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { RewardDeliveryHistoryInfoViewComponent } from "./reward-delivery-history-list/reward-delivery-history-info-view/reward-delivery-history-info-view.component";
import { RewardDeliveryHistoryListComponent } from "./reward-delivery-history-list/reward-delivery-history-list.component";
import { RewardDeliveryInfoComponent } from "./reward-delivery-list/reward-delivery-info/reward-delivery-info.component";
import { RewardDeliveryListComponent } from "./reward-delivery-list/reward-delivery-list.component";
import { RewardManagementInfoComponent } from "./reward-management-list/reward-management-info/reward-management-info.component";
import { RewardManagementListComponent } from "./reward-management-list/reward-management-list.component";
import { HealthRewardListComponent } from "./health-reward-list.component";

const routes: Routes = [
	{
		path: "",
		component: HealthRewardListComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "reward-delivery"
			},
			{
				path: "reward-delivery",
				pathMatch: "full",
				component: RewardDeliveryListComponent
			},
			{
				path: "reward-delivery-history",
				pathMatch: "full",
				component: RewardDeliveryHistoryListComponent
			},
			{
				path: "reward-management",
				pathMatch: "full",
				component: RewardManagementListComponent
			}
		]
	},
	{
		path: "delivery-info",
		children: [
			{
				path: "add",
				component: RewardDeliveryInfoComponent
			}
		]
	},
	{
		path: "history-info",
		children: [
			{
				path: "view/:deliveryId",
				data: {
					isViewMode: true
				},
				component: RewardDeliveryHistoryInfoViewComponent
			}
		]
	},
	{
		path: "management-info",
		children: [
			{
				path: "add",
				component: RewardManagementInfoComponent,
				data: {
					isCreateMode: true
				}
			},
			{
				path: "view/:rewardId",
				data: {
					isViewMode: true
				},
				component: RewardManagementInfoComponent
			},
			{
				path: "edit/:rewardId",
				data: {
					isEditMode: true
				},
				component: RewardManagementInfoComponent
			}
		]
	},
	{
		path: "**",
		redirectTo: "reward-delivery"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthRewardListRoutingModule {}
