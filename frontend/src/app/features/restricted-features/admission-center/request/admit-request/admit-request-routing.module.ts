import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { AdmitRequestDetailComponent } from "./admit-request-detail/admit-request-detail.component";
import { AdmitRequestListComponent } from "./admit-request-list/admit-request-list.component";
import { AdmitRequestComponent } from "./admit-request.component";
import { VerifyPatientComponent } from "./verify-patient/verify-patient.component";


const routes: Routes = [
	{
		path: "",
		component: AdmitRequestComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].ADMIT_REQUEST
		},
		children: [
      {
				path: "",
        pathMatch: "full",
				redirectTo: "pending",
			},
			{
				path: "pending",
				component: AdmitRequestListComponent
			},
      {
				path: "complete",
				component: AdmitRequestListComponent
			},
      {
        path: "verify-patient/:patientId/:admitId",
        component: VerifyPatientComponent
      },
      {
        path: "book-bed/:patientId/:admitId",
        component: AdmitRequestDetailComponent,
        data: { isEdit: true }
      },
      {
        path: "view-bed/:patientId/:admitId",
        component: AdmitRequestDetailComponent,
        data: { isEdit: false }
      }
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AdmitRequestRoutingModule {}
