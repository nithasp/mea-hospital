import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { BloodDispatchedListComponent } from "./blood-dispatched-list/blood-dispatched-list.component";
import { BloodDispatchedComponent } from "./blood-dispatched.component";

const routes: Routes = [
	{
		path: "",
		component: BloodDispatchedComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_DISPATCHED
		},
		children: [
			{
				path: "",
				component: BloodDispatchedListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BloodDispatchedRoutingModule {}
