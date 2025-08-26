import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { RadiologyItemComponent } from "./radiology-item.component";
import { RadiologyItemListComponent } from "./radiology-item-list/radiology-item-list.component";
import { RadiologyItemCreateComponent } from "./radiology-item-create/radiology-item-create.component";
import { PricingComponent } from "./pricing/pricing.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: RadiologyItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_RADIOLOGY_ITEM
		},
		children: [
			{
				path: "",
				component: RadiologyItemListComponent
			},
			{
				path: "create",
				component: RadiologyItemCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
			{
				path: "edit/:id",
				component: RadiologyItemCreateComponent,
        canDeactivate: [ConfirmationGuard],
			},
      {
        path: 'pricing',
        component: PricingComponent,
        canDeactivate: [ConfirmationGuard],
      },
      {
        path: 'pricing/:id',
        component: PricingComponent,
        canDeactivate: [ConfirmationGuard]
      },
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class RadiologyItemRoutingModule {}
