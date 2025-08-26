import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ServiceItemComponent } from "./service-item.component";
import { ServiceItemListComponent } from "./service-item-list/service-item-list.component";
import { ServiceItemCreateComponent } from "./service-item-create/service-item-create.component";
import { ServicePricingComponent } from "./service-pricing/service-pricing.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: ServiceItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SERVICE_ITEM
		},
		children: [
			{
				path: "",
				component: ServiceItemListComponent
			},
			{
				path: "create",
				component: ServiceItemCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
			{
				path: "edit/:id",
				component: ServiceItemCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
      {
        path: 'pricing',
        component: ServicePricingComponent,
        canDeactivate: [ConfirmationGuard]

      },
      {
        path: 'pricing/:id',
        component: ServicePricingComponent,
        canDeactivate: [ConfirmationGuard]

      }
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ServiceItemRoutingModule {}
