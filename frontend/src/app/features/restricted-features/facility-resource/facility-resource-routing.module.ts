import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "hospital-room"
	},
	{
		path: "hospital-room",
		loadChildren: () => import("./hospital-room/hospital-room.module").then(m => m.HospitalRoomModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "nurse-station",
		loadChildren: () => import("./nurse-station/nurse-station.module").then(m => m.NurseStationModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "equipment-management",
		loadChildren: () =>
			import("./equipment-management/equipment-management.module").then(m => m.EquipmentManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: "hospital-room"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class FacilityResourceRoutingModule {}
