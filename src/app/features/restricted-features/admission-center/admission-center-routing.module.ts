import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    redirectTo: SUB_MENU_ROUTES.admissionCenterRequest
  },
  {
    path: SUB_MENU_ROUTES.admissionCenterRequest,
    loadChildren: () => import("./request/request.module").then(m => m.RequestModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].ADMIT_REQUEST,
        redirectTo: FORBIDDEN_URL
      }
    }
  },
  {
    path: SUB_MENU_ROUTES.admissionCenterBedOverview,
    loadChildren: () => import("./bed-overview/bed-overview.module").then(m => m.BedOverviewModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].BED_OVERVIEW,
        redirectTo: FORBIDDEN_URL
      }
    }
  },
  {
    path: "**",
    redirectTo: SUB_MENU_ROUTES.admissionCenterRequest
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdmissionCenterRoutingModule { }
