import { ngxPermissionsGuard } from "ngx-permissions";

/* eslint-disable simple-import-sort/imports */
/* eslint-disable prettier/prettier */
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { LabListComponent } from "./lab-list/lab-list.component";
import { MealListComponent } from "./meal-list/meal-list.component";
import { MedicalPackageListComponent } from "./medical-package-list/medical-package-list.component";
import { PharmacyListComponent } from "./pharmacy-list/pharmacy-list.component";
import { RadiologyListComponent } from "./radiology-list/radiology-list.component";
import { ServiceListComponent } from "./service-list/service-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "content-list"
	},
	{
		path: "content-list",
		loadChildren: () => import("./contents/contents.module").then(m => m.ContentsModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].CONTENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "hospital-information",
		loadChildren: () => import("./hospital-info/hospital-info.module").then(m => m.HospitalInfoModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].HOSPITAL_INFO,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "radiology-prices",
		component: RadiologyListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].RADIOLOGY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "lab-prices",
		component: LabListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].LAB_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "service-prices",
		component: ServiceListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].SERVICE_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "phamarchy-prices",
		component: PharmacyListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].PHARMA_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "medical-prices",
		component: MedicalPackageListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].MEDICAL_PACKAGE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "meal-prices",
		component: MealListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientRelations].MEAL_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: "content-list"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientRelationsRoutingModule {}
