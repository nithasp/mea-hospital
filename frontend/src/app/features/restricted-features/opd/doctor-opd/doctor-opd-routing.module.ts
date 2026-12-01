import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { OpdStaffType } from "@shared/enums/opd-staff.type";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "patient-list"
	},
	{
		path: "patient-list",
		loadChildren: () => import("../opd-patient/opd-patient.module").then(m => m.OpdPatientModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			tabName: OpdStaffType.DOCTOR,
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.doctorOpd].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "patient-list/:patientId",
		loadChildren: () => import("../opd-patient-info/opd-patient-info.module").then(m => m.OpdPatientInfoModule),
		data: {
			tabName: OpdStaffType.DOCTOR
		}
	},
	{
		path: "patient-list/:patientId/:admissionId",
		loadChildren: () => import("src/app/features/restricted-features/ipd/ipd-patient-data/ipd-patient-data.module").then(m => m.IpdPatientDataModule),
		data: {
			tabName: OpdStaffType.DOCTOR
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DoctorOpdRoutingModule {}
