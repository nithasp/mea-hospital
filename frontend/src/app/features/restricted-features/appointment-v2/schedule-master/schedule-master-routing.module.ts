import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { ScheduleMasterLayoutComponent } from "./schedule-master-layout/schedule-master-layout.component";

const routes: Routes = [
	{
		path: "",
		component: ScheduleMasterLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "staff"
			},
			{
				path: "staff",
				loadChildren: () => import("./staff/staff.module").then(m => m.StaffModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
				}
			},
			{
				path: "station",
				loadChildren: () => import("./station/station.module").then(m => m.StationModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
				}
			},
			{
				path: "equipment",
				loadChildren: () => import("./equipment/equipment.module").then(m => m.EquipmentModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
				}
			}
		]
	}
	// {
	// 	path: "**",
	// 	redirectTo: "staff"
	// }
];
@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ScheduleMasterRoutingModule {}
