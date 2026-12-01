import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { RadiologyCatalogLayoutComponent } from "./radiology-catalog-layout/radiology-catalog-layout.component";

const routes: Routes = [
	{
		path: "",
		component: RadiologyCatalogLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_RADIOLOGY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "radiology-item"
			},
			{
				path: "radiology-item",
				loadChildren: () => import("./radiology-item/radiology-item.module").then(m => m.RadiologyItemModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_RADIOLOGY_ITEM
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "radiology-item"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class RadiologyCatalogRoutingModule {}
