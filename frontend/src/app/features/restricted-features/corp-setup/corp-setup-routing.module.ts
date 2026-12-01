import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "company"
	},
	{
		path: "company",
		loadChildren: () => import("./company-setup/company-setup.module").then(m => m.CompanySetupModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].COMPANY,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "hospital",
		loadChildren: () => import("./hospital-setup/hospital-setup.module").then(m => m.HospitalSetupModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "clinic",
		loadChildren: () => import("./clinic-setup/clinic-setup.module").then(m => m.ClinicSetupModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "department",
		loadChildren: () =>
			import("@shared/components/feature/department-view/department-view.module").then(m => m.DepartmentViewModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].DEPARTMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "seed-configuration",
		loadChildren: () =>
			import("./seed-configuration/seed-configuration-list.module").then(m => m.SeedConfigurationListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: "company"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CorpSetupRoutingModule {}
