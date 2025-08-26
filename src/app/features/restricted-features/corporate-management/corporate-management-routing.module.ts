import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "income-type"
	},
	{
		path: "income-type",
		loadChildren: () => import("./income-type/income-type.module").then(m => m.IncomeTypeModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].INCOME_TYPE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "medical-code-list",
		loadChildren: () => import("./medical-code-list/medical-code-list.module").then(m => m.MedicalCodeListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].MEDICAL_CODE_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "lab-catalog",
		loadChildren: () => import("./lab-catalog/lab-catalog.module").then(m => m.LabCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "catalog",
		loadChildren: () => import("./catalog-master/catalog-master.module").then(m => m.CatalogMasterModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "radiology-catalog",
		loadChildren: () => import("./radiology-catalog/radiology-catalog.module").then(m => m.RadiologyCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_RADIOLOGY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "service-catalog",
		loadChildren: () => import("./service-catalog/service-catalog.module").then(m => m.ServiceCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SERVICE_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "supply-catalog",
		loadChildren: () => import("./supply-catalog/supply-catalog.module").then(m => m.SupplyCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SUPPLY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "pharmacy-catalog",
		loadChildren: () => import("./pharmacy-catalog/pharmacy-catalog.module").then(m => m.PharmacyCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PHARMACY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "patient-billing-code",
		loadChildren: () =>
			import("./patient-billing-code/patient-billing-code.module").then(m => m.PatientBillingCodeModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PATIENT_BILLING_CODE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "drug-interaction",
		loadChildren: () => import("./drug-interaction/drug-interaction.module").then(m => m.DrugInteractionModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_DRUG_INTERACTION,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: "nutrition-meal-catalog",
		loadChildren: () =>
			import("./nutrition-meal-catalog/nutrition-meal-catalog.module").then(m => m.NutritionMealCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_NUTRITION_MEAL_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: "medical-package-catalog",
		loadChildren: () =>
			import("./medical-package-catalog/medical-package-catalog.module").then(m => m.MedicalPackageCatalogModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_MEDICAL_PACKAGE_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: "catalog"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CorporateManagementRoutingModule {}
