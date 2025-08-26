import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { BloodReservedListComponent } from "./blood-reserved-list/blood-reserved-list.component";
import { BloodReservedComponent } from "./blood-reserved.component";

const routes: Routes = [
	{
		path: "",
		component: BloodReservedComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_RESERVED
		},
		children: [
			{
				path: "",
				component: BloodReservedListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BloodReservedRoutingModule {}
