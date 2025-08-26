import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { NutritionMealCatalogLayoutComponent } from "./nutrition-meal-catalog-layout/nutrition-meal-catalog-layout.component";

const routes: Routes = [
	{
		path: "",
		component: NutritionMealCatalogLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_NUTRITION_MEAL_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "nutrition-item"
			},
			{
				path: "nutrition-item",
				loadChildren: () => import("./nutrition-item/nutrition-item.module").then(m => m.NutritionItemModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_NUTRITION_MEAL_ITEM
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "nutrition-item"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class NutritionMealCatalogRoutingModule {}
