import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';

import { EquipmentComponent } from './equipment.component';
import { EquipmentListComponent } from './equipment-list/equipment-list.component';

const routes: Routes = [
  {
    path: "",
    component: EquipmentComponent,
    canActivate: [ngxPermissionsGuard],
    data: {
      writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
    },
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "equipment-list",
      },
      {
        path: "equipment-list",
        component: EquipmentListComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EquipmentRoutingModule { }
