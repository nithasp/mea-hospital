import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { LabItemComponent } from "./lab-item.component";
import { LabItemListComponent } from "./lab-item-list/lab-item-list.component";
import { LabItemCreateComponent } from "./lab-item-create/lab-item-create.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: LabItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_ITEM
		},
		children: [
			{
				path: "",
				component: LabItemListComponent
			},
			// {
			// 	path: "create",
			// 	component: LabItemCreateComponent
			// },
			{
				path: ":id",
				component: LabItemCreateComponent,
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
export class LabItemRoutingModule {}
