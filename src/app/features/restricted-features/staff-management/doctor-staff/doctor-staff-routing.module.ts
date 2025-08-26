import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getStaffManagementRoutes } from "@shared/functions/route.functions";

const routes: Routes = getStaffManagementRoutes(
	SUB_MENU_KEYS[MAIN_MENUS_KEYS.staffManagement].DOCTOR,
	StaffTypeEnum.DOCTOR,
	ListingTileEnum.DOCTOR_STAFF
);

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DoctorStaffRoutingModule {}
