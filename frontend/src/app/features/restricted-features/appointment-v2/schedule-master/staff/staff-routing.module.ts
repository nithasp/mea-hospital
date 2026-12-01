import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';

import { StaffComponent } from './staff.component';
import { StaffListComponent } from '../staff/staff-list/staff-list.component';
import { DoctorScheduleDetailsComponent } from './doctor-schedule-details/doctor-schedule-details.component';
import { OtherStaffScheduleDetailsComponent } from './other-staff-schedule-details/other-staff-schedule-details.component';

const routes: Routes = [
  {
    path: "",
    component: StaffComponent,
    canActivate: [ngxPermissionsGuard],
    data: {
      writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
    },
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "doctor-list",
      },
      {
        path: "doctor-list",
        component: StaffListComponent
      },
      {
        path: "other-medical-staff-list",
        component: StaffListComponent
      },
      {
        path: "view-doctor-schedule/:staffUlId",
        component: DoctorScheduleDetailsComponent
      },
      {
        path: "other-staff-schedule/:staffUlId",
        component: OtherStaffScheduleDetailsComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StaffRoutingModule { }
