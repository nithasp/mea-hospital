import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PharmacyLayoutComponent } from './pharmacy-layout/pharmacy-layout.component';
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
const routes: Routes = [
  { 
    path: '', 
    component: PharmacyLayoutComponent,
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
export class IpdPharmacyRoutingModule { }
