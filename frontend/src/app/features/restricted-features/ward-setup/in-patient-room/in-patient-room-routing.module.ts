import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { InPatientRoomComponent } from "./in-patient-room.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { InPatientRoomListComponent } from "./in-patient-room-list/in-patient-room-list.component";
// TODO:: inside m
const routes: Routes = [
	{
		path: "",
		component: InPatientRoomComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_IN_PATIENT_ROOM
		},
		children: [
			{
				path: "",
				component: InPatientRoomListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InPatientRoomRoutingModule {}
