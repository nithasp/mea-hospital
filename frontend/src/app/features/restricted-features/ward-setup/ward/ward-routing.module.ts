import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { WardListComponent } from "./ward-list/ward-list.component";
import { WardComponent } from "./ward.component";
// TODO:: inside m
const routes: Routes = [
	{
		path: "",
		component: WardComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_WARD
		},
		children: [
			{
				path: "",
				component: WardListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class WardRoutingModule {}
