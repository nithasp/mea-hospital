import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { CreateAppointmentComponent } from "./create-appointment/create-appointment.component";
import { ScheduleListComponent } from "./schedule-list/schedule-list.component";
import { ScheduledComponent } from "./scheduled.component";

const routes: Routes = [
	{
		path: "",
		component: ScheduledComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "schedule-list"
			},
			{
				path: "schedule-list",
				component: ScheduleListComponent
			},
			{
				path: "create-new-appointment",
				component: CreateAppointmentComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ScheduledRoutingModule {}
