import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.scheduleMaster
	},
	{
		path: SUB_MENU_ROUTES.scheduleMaster,
		loadChildren: () => import("./schedule-master/schedule-master.module").then(m => m.ScheduleMasterModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.appointmentMagangement,
		loadChildren: () =>
			import("./appointment-management/appointment-management.module").then(m => m.AppointmentManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.scheduleMaster
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AppointmentV2RoutingModule {}
