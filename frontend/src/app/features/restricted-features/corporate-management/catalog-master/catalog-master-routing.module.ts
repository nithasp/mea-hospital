import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { CatalogMasterListComponent } from "./catalog-master-list/catalog-master-list.component";
import { CatalogUpdateComponent } from "./catalog-update/catalog-update.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: CatalogMasterListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "details/:id",
		component: CatalogUpdateComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: CATALOG_CONFIG.RADIOLOGY.key,
				loadChildren: () =>
					import("./catalog-radiology-master/catalog-radiology-master.module").then(m => m.CatalogRadiologyMasterModule)
			},
			{
				path: CATALOG_CONFIG.LAB.key,
				loadChildren: () => import("./catalog-lab-master/catalog-lab-master.module").then(m => m.CatalogLabMasterModule)
			},
			{
				path: CATALOG_CONFIG.SUPPLY.key,
				loadChildren: () =>
					import("./catalog-supply-master/catalog-supply-master.module").then(m => m.CatalogSupplyMasterModule)
			},
			{
				path: CATALOG_CONFIG.PHARMACY.key,
				loadChildren: () =>
					import("./catalog-pharmacy-master/catalog-pharmacy-master.module").then(m => m.CatalogPharmacyMasterModule)
			},
			{
				path: CATALOG_CONFIG.SERVICES.key,
				loadChildren: () =>
					import("./catalog-services-master/catalog-services-master.module").then(m => m.CatalogServicesMasterModule)
			},
      {
				path: CATALOG_CONFIG.NUTRITION_MEAL.key,
				loadChildren: () =>
					import("./catalog-nutrition-meal-master/catalog-nutrition-meal-master.module").then(
						m => m.CatalogNutritionMealMasterModule)
      },
			{
				path: "",
				pathMatch: "full",
				redirectTo: CATALOG_CONFIG.RADIOLOGY.key
			},
			{
				path: "**", 
				redirectTo: ""
			}
		]
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CatalogMasterRoutingModule {}
