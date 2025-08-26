import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { RequestedComponent } from "./requested.component";
import { RequestedListComponent } from "./requested-list/requested-list.component";

const routes: Routes = [
	{
		path: "",
		component: RequestedComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "requested-list"
			},
			{
				path: "requested-list",
				component: RequestedListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class RequestedRoutingModule {}
