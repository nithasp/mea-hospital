import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { NurseStationInfoComponent } from "./nurse-station-info/nurse-station-info.component";
import { NurseStationListComponent } from "./nurse-station-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: NurseStationListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT
		}
	},
	{
		path: "add",
		pathMatch: "full",
		component: NurseStationInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT
		}
	},
	{
		path: ":nurseStationIdUlid/info",
		component: NurseStationInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT
		}
	},
	{
		path: ":nurseStationIdUlid/edit",
		component: NurseStationInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT,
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
export class NurseStationRoutingModule {}
