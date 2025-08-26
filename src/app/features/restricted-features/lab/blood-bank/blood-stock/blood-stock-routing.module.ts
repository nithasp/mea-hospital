import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { BloodStockListComponent } from "./blood-stock-list/blood-stock-list.component";
import { BloodStockComponent } from "./blood-stock.component";

const routes: Routes = [
	{
		path: "",
		component: BloodStockComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_STOCK
		},
		children: [
			{
				path: "",
				component: BloodStockListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BloodStockRoutingModule {}
