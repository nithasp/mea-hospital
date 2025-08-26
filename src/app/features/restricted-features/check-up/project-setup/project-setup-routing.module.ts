import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { ProjectSetupComponent } from './project-setup/project-setup.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { ProjectCreateComponent } from './project-create/project-create.component';
import { MedicalPackageEmployeeComponent } from './medical-package-employee/medical-package-employee.component';

const routes: Routes = [
  {
		path: "",
		component: ProjectSetupComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PROJECT_SETUP,
				redirectTo: FORBIDDEN_URL
			}
		},
    children: [
      {
				path: "project-list",
				component: ProjectListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PROJECT_SETUP,
				}
			},
      {
				path: "create-project",
				component: ProjectCreateComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PROJECT_SETUP,
				}
			},
      {
				path: "edit-project/:projectId",
				component: ProjectCreateComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PROJECT_SETUP,
				}
			},
      {
				path: "add-employee/project/:projectId/package/:medicalPackageId",
				component: MedicalPackageEmployeeComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PROJECT_SETUP,
				}
			},
      {
				path: "**",
				redirectTo: "project-list"
			}
    ]
		
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProjectSetupRoutingModule { }
