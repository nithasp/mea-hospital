import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "opd-patient-list"
	},
	{
		path: "opd-patient-list",
		loadChildren: () => import("./opd-patient/opd-patient.module").then(m => m.OpdPatientModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.nurseOpd].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "medical-record",
		loadChildren: () =>
			import(
				"src/app/features/restricted-features/opd/medical-record-managment-form/medical-record-management-form.module"
			).then(m => m.MedicalRecordManagementFormModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.doctorOpd].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OpdRoutingModule {}
