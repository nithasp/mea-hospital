import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { CompleteListComponent } from "./complete-list/complete-list.component";
import { CompletedComponent } from "./completed.component";

const routes: Routes = [
	{
		path: "",
		component: CompletedComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "complete-list"
			},
			{
				path: "complete-list",
				component: CompleteListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CompletedRoutingModule {}
