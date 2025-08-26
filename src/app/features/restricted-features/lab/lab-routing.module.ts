import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

//patient-investigation
const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "patient-investigation"
	},
	{
		path: "patient-investigation",
		loadChildren: () =>
			import("./patient-investigation/patient-investigation.module").then(m => m.PatientInvestigationModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].LAB_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "report-entry",
		loadChildren: () => import("./report-entry/report-entry.module").then(m => m.ReportEntryModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].LAB_REPORT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "blood-bank",
		loadChildren: () => import("./blood-bank/blood-bank.module").then(m => m.BloodBankModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_BANK,
				redirectTo: FORBIDDEN_URL
			}
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class LabRoutingModule {}
