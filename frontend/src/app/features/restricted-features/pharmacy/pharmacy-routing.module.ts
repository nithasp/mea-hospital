import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    redirectTo: SUB_MENU_ROUTES.opdPharmacy
  },
  {
    path: SUB_MENU_ROUTES.opdPharmacy,
    loadChildren: () => import("./opd-pharmacy/opd-pharmacy.module").then(m => m.OpdPharmacyModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.pharmacy].PHARMACY_DASHBOARD,
        redirectTo: FORBIDDEN_URL
      }
    }
  },
  {
    path: SUB_MENU_ROUTES.ipdPharmacy,
    loadChildren: () => import("./ipd-pharmacy/ipd-pharmacy.module").then(m => m.IpdPharmacyModule),
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.pharmacy].PHARMACY_DASHBOARD,
        redirectTo: FORBIDDEN_URL
      }
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PharmacyRoutingModule { }
