import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ExistingPatientAppointmentInfoComponent } from "./existing-patient-appointment-info.component";
import { PatientAppointmentMainComponent } from "./patient-appointment-main/patient-appointment-main.component";

const routes: Routes = [
	{
		path: "",
		component: ExistingPatientAppointmentInfoComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].APPOINTMENT_MANAGEMENT
		},
    children: [
      {
				path: "",
				component: PatientAppointmentMainComponent
			},
    ]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ExistingPatientAppointmentInfoRoutingModule {}
