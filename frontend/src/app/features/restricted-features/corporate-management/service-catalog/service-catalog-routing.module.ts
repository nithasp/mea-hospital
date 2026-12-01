import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ServiceCatalogComponent } from "./service-catalog/service-catalog.component";

const routes: Routes = [
	{
		path: "",
		component: ServiceCatalogComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SERVICE_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "service-item"
			},
			{
				path: "service-item",
				loadChildren: () => import("./service-item/service-item.module").then(m => m.ServiceItemModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SERVICE_ITEM
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "service-item"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ServiceCatalogRoutingModule {}
