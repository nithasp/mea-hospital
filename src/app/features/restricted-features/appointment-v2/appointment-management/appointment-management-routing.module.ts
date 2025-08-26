import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { AppointmentManagementLayoutComponent } from "./appointment-management-layout/appointment-management-layout.component";
import { DoctorScheduleComponent } from "./doctor-schedule/doctor-schedule.component";

const routes: Routes = [
	{
		path: "",
		component: AppointmentManagementLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "requested"
			},
			{
				path: "scheduled",
				loadChildren: () => import("./scheduled/scheduled.module").then(m => m.ScheduledModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
				}
			},
      {
				path: "requested",
				loadChildren: () => import("./requested/requested.module").then(m => m.RequestedModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
				}
			},
			{
				path: "completed",
				loadChildren: () => import("./completed/completed.module").then(m => m.CompletedModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
				}
			}, 
      {
        path: "doctor-schedule",
        component: DoctorScheduleComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
        }
      }
		]
	},
  {
    path: "existing-patient-appointment-info/:id",
    loadChildren: () => import("./existing-patient-appointment-info/existing-patient-appointment-info.module").then(m => m.ExistingPatientAppointmentInfoModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
    }
  }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AppointmentManagementRoutingModule {}
