import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BuildingViewComponent } from "@shared/components/feature/building-view/building-view.component";
import { DepartmentViewComponent } from "@shared/components/feature/department-view/department-view.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";

import { AddClinicComponent } from "./add-clinic/add-clinic.component";
import { ClinicInfoComponent } from "./clinic-info/clinic-info.component";
import { ClinicWrapperComponent } from "./clinic-wrapper/clinic-wrapper.component";
import { ClinicListComponent } from "./clinic-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: ClinicListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC
		}
	},
	{
		path: "add",
		pathMatch: "full",
		component: AddClinicComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC
		}
	},
	{
		path: ":clinicId",
		component: ClinicWrapperComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "info"
			},
			{
				path: "info",
				component: ClinicInfoComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC
				}
			},
			{
				path: "building",
				component: BuildingViewComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC,
					buildingEntity: BuildingEntityEnum.CLINIC
				}
			},
			{
				path: "department",
				component: DepartmentViewComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC,
					departmentEntity: DepartmentEntityEnum.CLINIC
				}
			}
		]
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
export class ClinicSetupRoutingModule {}
