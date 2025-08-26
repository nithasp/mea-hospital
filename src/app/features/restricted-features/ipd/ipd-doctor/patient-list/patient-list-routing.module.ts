import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientListLayoutComponent } from './patient-list-layout/patient-list-layout.component';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { PatientListComponent } from './patient-list.component';
import { OpdStaffType } from '@shared/enums/opd-staff.type';

const routes: Routes = [
  {
    path: "",
    component: PatientListLayoutComponent,
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST,
        redirectTo: FORBIDDEN_URL
      }
    },
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "all-patient",
      },
      {
        path: "all-patient",
        component: PatientListComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST
        }
      },
      {
        path: "admitted",
        component: PatientListComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST
        }
      },
      {
        path: "awaiting",
        component: PatientListComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST
        }
      },
      {
        path: "completed",
        component: PatientListComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST
        }
      },
			{
				path: ":patientId",
				loadChildren: () => import("src/app/features/restricted-features/opd/opd-patient-info/opd-patient-info.module").then(m => m.OpdPatientInfoModule),
				data: {
					tabName: OpdStaffType.DOCTOR,
					hideHeader: true
				}
			},
      {
        path: ":patientId/:admissionId",
        loadChildren: () => import("../../ipd-patient-data/ipd-patient-data.module").then(m => m.IpdPatientDataModule),
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST
        }
      },
    ]
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PatientListRoutingModule { }
