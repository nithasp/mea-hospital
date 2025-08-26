import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";

import { SupplyItemComponent } from "./supply-item.component";
import { SupplyItemCreateComponent } from "./supply-item-create/supply-item-create.component";
import { SupplyItemListComponent } from "./supply-item-list/supply-item-list.component";
import { SupplySetupPricingComponent } from "./supply-setup-pricing/supply-setup-pricing.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: SupplyItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SUPPLY_ITEM
		},
		children: [
			{
				path: "",
				component: SupplyItemListComponent
			},
			{
				path: "create",
				component: SupplyItemCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
      {
        path: "pricing",
        component: SupplySetupPricingComponent,
        canDeactivate: [ConfirmationGuard]
      },
      {
        path: "pricing/:id",
        component: SupplySetupPricingComponent,
        canDeactivate: [ConfirmationGuard]
      },
      {
				path: "edit/:id",
				component: SupplyItemCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
			
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SupplyItemRoutingModule {}
