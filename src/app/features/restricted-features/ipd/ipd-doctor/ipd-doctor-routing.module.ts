import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    redirectTo: SUB_MENU_ROUTES.ipdDoctorPatientList
  },
  {
    path: SUB_MENU_ROUTES.ipdDoctorPatientList,
    loadChildren: () => import("./patient-list/patient-list.module").then(m => m.PatientListModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST,
        redirectTo: FORBIDDEN_URL
      }
    }
  },
  {
    path: "**",
    redirectTo: SUB_MENU_ROUTES.ipdDoctorPatientList
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IpdDoctorRoutingModule { }
