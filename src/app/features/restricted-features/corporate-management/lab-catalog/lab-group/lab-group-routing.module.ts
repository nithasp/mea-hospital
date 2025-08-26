import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { LabGroupComponent } from "./lab-group.component";
import { LabGroupListComponent } from "./lab-group-list/lab-group-list.component";
import { LabGroupCreateComponent } from "./lab-group-create/lab-group-create.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: LabGroupComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_GROUP
		},
		children: [
			{
				path: "",
				component: LabGroupListComponent
			},
			// {
			// 	path: "create",
			// 	component: LabGroupCreateComponent
			// },
			{
				path: ":id",
				component: LabGroupCreateComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: ":id/pricing",
				loadChildren: () => import("./lab-setup-pricing/lab-setup-pricing.module").then(m => m.LabSetupPricingModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					preload: true,
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_CATALOG
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class LabGroupRoutingModule {}
