import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { BloodBankLayoutComponent } from "./blood-bank-layout/blood-bank-layout.component";

const routes: Routes = [
	{
		path: "",
		component: BloodBankLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_BANK,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "blood-stock"
			},
			{
				path: "blood-stock",
				loadChildren: () => import("./blood-stock/blood-stock.module").then(m => m.BloodStockModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_STOCK
				}
			},
			{
				path: "blood-reserved",
				loadChildren: () => import("./blood-reserved/blood-reserved.module").then(m => m.BloodReservedModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_RESERVED
				}
			},
			{
				path: "blood-dispatched",
				loadChildren: () => import("./blood-dispatched/blood-dispatched.module").then(m => m.BloodDispatchedModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_DISPATCHED
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "blood-stock"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BloodBankRoutingModule {}
