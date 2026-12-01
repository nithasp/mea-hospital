import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "doctor"
	},
	{
		path: "doctor",
		loadChildren: () => import("./doctor-staff/doctor-staff.module").then(m => m.DoctorStaffModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.staffManagement].DOCTOR,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "nurse",
		loadChildren: () => import("./nurse-staff/nurse-staff.module").then(m => m.NurseStaffModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.staffManagement].NURSE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "other-medical-staff",
		loadChildren: () => import("./other-medical-staff/other-medical-staff.module").then(m => m.OtherMedicalStaffModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.staffManagement].OTHER_MEDICAL_STAFF,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "non-medical-staff",
		loadChildren: () => import("./non-medical-staff/non-medical-staff.module").then(m => m.NonMedicalStaffModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.staffManagement].NON_MEDICAL_STAFF,
				redirectTo: FORBIDDEN_URL
			}
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class StaffManagementRoutingModule {}
