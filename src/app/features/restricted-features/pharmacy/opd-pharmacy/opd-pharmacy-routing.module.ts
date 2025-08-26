import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from "ngx-permissions";
import { OpdPharmacyLayoutComponent } from './opd-pharmacy-layout/opd-pharmacy-layout.component';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { PatientListLayoutComponent } from './patient-list/patient-list-layout/patient-list-layout.component';
import { PatientListComponent } from './patient-list/patient-list.component';

const routes: Routes = [
  {
		path: "",
		component: OpdPharmacyLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.pharmacy].PHARMACY_DASHBOARD,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
        path: '', 
        loadChildren: () => import('./pharmacy/pharmacy.module').then(m => m.PharmacyModule)
			},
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
export class OpdPharmacyRoutingModule { }
