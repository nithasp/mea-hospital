import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "ward"
	},
	{
		path: "ward",
		loadChildren: () => import("./ward/ward.module").then(m => m.WardModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_WARD,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "in-patient-room",
		loadChildren: () => import("./in-patient-room/in-patient-room.module").then(m => m.InPatientRoomModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_IN_PATIENT_ROOM,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "bed",
		loadChildren: () => import("./bed/bed.module").then(m => m.BedModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_BED,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
    
      path: "room-type",
      loadChildren: () => import("../setting/room-type/room-type.module").then(m=>m.RoomTypeModule)
  }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class WardSetupRoutingModule {}
