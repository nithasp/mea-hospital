import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BuildingViewComponent } from "@shared/components/feature/building-view/building-view.component";
import { DepartmentViewComponent } from "@shared/components/feature/department-view/department-view.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";

import { AddHospitalComponent } from "./add-hospital/add-hospital.component";
import { HospitalInfoComponent } from "./hospital-info/hospital-info.component";
import { HospitalWrapperComponent } from "./hospital-wrapper/hospital-wrapper.component";
import { HospitalListComponent } from "./hospital-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: HospitalListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL
		}
	},
	{
		path: "add",
		component: AddHospitalComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL
		}
	},
	{
		path: ":hospitalId",
		component: HospitalWrapperComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "info"
			},
			{
				path: "info",
				component: HospitalInfoComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL
				}
			},
			{
				path: "building",
				component: BuildingViewComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL,
					buildingEntity: BuildingEntityEnum.HOSPITAL
				}
			},
			{
				path: "department",
				component: DepartmentViewComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL,
					departmentEntity: DepartmentEntityEnum.HOSPITAL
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
export class HospitalSetupRoutingModule {}
