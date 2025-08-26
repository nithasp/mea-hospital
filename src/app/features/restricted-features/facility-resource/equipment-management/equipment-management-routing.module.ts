import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { EquipmentInfoComponent } from "./equipment-info/equipment-info.component";
import { EquipmentListComponent } from "./equipment-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: EquipmentListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT
		}
	},
	{
		path: "add",
		pathMatch: "full",
		component: EquipmentInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT
		}
	},
	{
		path: ":equipmentIdUlid/info",
		component: EquipmentInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT
		}
	},
	{
		path: ":equipmentIdUlid/edit",
		component: EquipmentInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT,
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
export class EquipmentManagementRoutingModule {}
