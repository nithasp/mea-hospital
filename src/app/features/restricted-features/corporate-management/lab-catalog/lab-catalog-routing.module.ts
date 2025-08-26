import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { LabCatalogLayoutComponent } from "./lab-catalog-layout/lab-catalog-layout.component";

const routes: Routes = [
	{
		path: "",
		component: LabCatalogLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "lab-item"
			},
			{
				path: "lab-item",
				loadChildren: () => import("./lab-item/lab-item.module").then(m => m.LabItemModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_ITEM
				}
			},
			{
				path: "lab-group",
				loadChildren: () => import("./lab-group/lab-group.module").then(m => m.LabGroupModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_CATALOG
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "lab-item"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class LabCatalogRoutingModule {}
