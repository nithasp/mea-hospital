import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RequestLayoutComponent } from './request-layout/request-layout.component';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';

const routes: Routes = [
	{
		path: "",
		component: RequestLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].ADMIT_REQUEST,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "",
				pathMatch: "full",
				redirectTo: "admit-request"
			},
			{
				path: "admit-request",
				loadChildren: () => import("./admit-request/admit-request.module").then(m => m.AdmitRequestModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].ADMIT_REQUEST
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "admit-request"
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RequestRoutingModule { }
