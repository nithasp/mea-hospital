import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { PharmacyItemListComponent } from "./pharmacy-item-list/pharmacy-item-list.component";
import { PharmacyItemComponent } from "./pharmacy-item.component";

const routes: Routes = [
	{
		path: "",
		component: PharmacyItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PHARMACY_ITEM
		},
		children: [
			{
				path: "",
				component: PharmacyItemListComponent
			},
			// {
			// 	path: "create",
			// 	loadChildren: () =>
			// 		import("./pharmacy-item-create/pharmacy-item-create.module").then(m => m.PharmacyItemCreateModule)
			// },
			{
				path: "duplicate-create/:id",
				loadChildren: () =>
					import("./pharmacy-item-create/pharmacy-item-create.module").then(m => m.PharmacyItemCreateModule)
			},
			{
				path: ":id",
				loadChildren: () =>
					import("./pharmacy-item-create/pharmacy-item-create.module").then(m => m.PharmacyItemCreateModule)
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PharmacyItemRoutingModule {}
