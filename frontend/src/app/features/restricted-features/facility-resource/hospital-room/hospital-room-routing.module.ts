import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { HospitalRoomInfoComponent } from "./hospital-room-info/hospital-room-info.component";
import { HospitalRoomListComponent } from "./hospital-room-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: HospitalRoomListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM
		}
	},
	{
		path: "add",
		pathMatch: "full",
		component: HospitalRoomInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM
		}
	},
	{
		path: ":hospitalRoomIdUlid/info",
		component: HospitalRoomInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM
		}
	},
	{
		path: ":hospitalRoomIdUlid/edit",
		component: HospitalRoomInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM,
			isEditMode: true
		}
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HospitalRoomRoutingModule {}
