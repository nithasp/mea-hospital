import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { HealthcareCenterSettingComponent } from "./healthcare-center-setting.component";
import { ManageMemberLevelComponent } from "./manage-member-level/manage-member-level.component";
import { ManageUserComponent } from "./manage-user/manage-user.component";
import { ManageMemberLevelInfoComponent } from "./manage-member-level/manage-member-level-info/manage-member-level-info.component";
import { ManageUserInfoViewComponent } from "./manage-user/manage-user-info-view/manage-user-info-view.component";
import { ManageUserInfoComponent } from "./manage-user/manage-user-info/manage-user-info.component";
import { ExchangeManagementComponent } from "./exchange-management/exchange-management.component";


const routes: Routes = [
	{
		path: "",
		component: HealthcareCenterSettingComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "manage-member-level"
			},
			{
				path: "manage-member-level",
				pathMatch: "full",
				component: ManageMemberLevelComponent
			},
      {
				path: "manage-user",
				pathMatch: "full",
				component: ManageUserComponent
			},
      {
				path: "exchange-management",
				pathMatch: "full",
				component: ExchangeManagementComponent
			},
		]
  },
  {
    path: "manage-member-level",
    children: [
			{
				path: "edit/:memberLevelId",
				data: {
					isEditMode: true
				},
				component: ManageMemberLevelInfoComponent
			}
    ]
  },
  {
		path: "manage-user",
		children: [
      {
				path: "add",
				component: ManageUserInfoComponent
			},
      {
				path: "edit/:manageUserId",
				data: {
					isEditMode: true
				},
				component: ManageUserInfoComponent
			},
			{
				path: "view/:manageUserId",
				component: ManageUserInfoViewComponent
			}
		]
	},
	{
		path: "**",
		redirectTo: "manage-member-level"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthcareCenterSettingRoutingModule {}
