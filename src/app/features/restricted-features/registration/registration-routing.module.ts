import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "patient-list"
	},
	{
		path: "patient-list",
		loadChildren: () => import("./patient-list/patient-list.module").then(m => m.PatientListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "medical-record",
		loadChildren: () => import("./medical-record-mgmt/medical-record-mgmt.module").then(m => m.MedicalRecordMgmtModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].MEDICAL_RECORD_MGMT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: "employee",
		loadChildren: () => import("./employee/employee.module").then(m => m.EmployeeModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].EMPLOYEE_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: "patient-list"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class RegistrationRoutingModule {}
