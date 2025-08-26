import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { OrRequestLayoutComponent } from "./or-request-layout/or-request-layout.component";

const routes: Routes = [
  {
		path: "view/:patientId",
		component: OrRequestLayoutComponent,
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
        loadChildren: () =>
              import("../patient-list-requests/patient-view/patient-view.module").then(m => m.PatientViewModule),
        canActivate: [ngxPermissionsGuard],
        data: {
          permissions: {
            only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.operation].PATIENT_LIST,
            redirectTo: FORBIDDEN_URL
          }
        },
      },
    ]
  },
	{
		path: "**",
		redirectTo: "view"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OrRequestRoutingModule {}
