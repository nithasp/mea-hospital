import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';

import { StationComponent } from './station.component';
import { StationListComponent } from './station-list/station-list.component';
import { StationScheduleDetailsComponent } from './station-schedule-details/station-schedule-details.component';

const routes: Routes = [
  {
    path: "",
    component: StationComponent,
    canActivate: [ngxPermissionsGuard],
    data: {
      writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
    },
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "station-list",
      },
      {
        path: "station-list",
        component: StationListComponent
      },
      {
        path: "station-details/:id",
        component: StationScheduleDetailsComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StationRoutingModule { }
