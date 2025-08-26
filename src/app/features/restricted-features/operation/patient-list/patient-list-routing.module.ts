import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { PatientListRequestsComponent } from "./patient-list-requests/patient-list-requests.component";
import { PatientListScheduledComponent } from "./patient-list-scheduled/patient-list-scheduled.component";
import { PatientListCompletedComponent } from "./patient-list-completed/patient-list-completed.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "patient-list"
	},
	{
		path: "patient-list",
		component: PatientListLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.operation].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "request"
			},
			{
				path: "request",
				component: PatientListRequestsComponent
			},
			// {
			// 	path: "request/:id",
			// 	loadChildren: () =>
			// 		import("./patient-list-requests/patient-view/patient-view.module").then(m => m.PatientViewModule)
			// },
			{
				path: "scheduled",
				component: PatientListScheduledComponent
			},
			{
				path: "completed",
				component: PatientListCompletedComponent
			},
      {
        path: "request/:id",
        loadChildren: () => import("./or-request/or-request.module").then(m => m.OrRequestModule)
      },
			{
				path: "**",
				redirectTo: "request"
			}
		]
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
export class PatientListRoutingModule {}
