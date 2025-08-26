import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "operation"
	},
	{
		path: "operation",
		loadChildren: () =>
			import("./patient-list/patient-list.module").then(m => m.PatientListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.operation].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
    path: "**",
    redirectTo: "operation"
  }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OperationRoutingModule {}
