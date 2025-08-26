import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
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
		loadChildren: () => import("./patient-list/patient-list.module").then(m => m.PatientListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientReview].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "patient-list/:patientId",
		loadChildren: () =>
			import("src/app/features/restricted-features/opd/opd-patient-info/opd-patient-info.module").then(
				m => m.OpdPatientInfoModule
			),
		data: {
			tabName: OpdStaffType.NURSE,
			isViewOnly: true
		}
	},
	{
		path: "patient-list/:patientId/:admissionId",
		loadChildren: () =>
			import("src/app/features/restricted-features/ipd/ipd-patient-data/ipd-patient-data.module").then(
				m => m.IpdPatientDataModule
			),
		data: {
			isViewOnly: true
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
export class PatientReviewRoutingModule {}
