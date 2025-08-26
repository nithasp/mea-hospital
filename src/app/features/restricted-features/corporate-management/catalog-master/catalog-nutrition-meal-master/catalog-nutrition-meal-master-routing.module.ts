import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";

import { IngredientItemsComponent } from "./ingredient-items/ingredient-items.component";
import { NutritionMealUnitsComponent } from "./nutrition-meal-units/nutrition-meal-units.component";
import { NutritionValueComponent } from "./nutrition-value/nutrition-value.component";
import { CatalogNutritionMealMasterComponent } from "./catalog-nutrition-meal-master.component";

const routes: Routes = [
	{
		path: "",
		component: CatalogNutritionMealMasterComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "nutrition_meal_category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "nutrition_meal_nutrition_value",
				component: NutritionValueComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "nutrition_meal_ingredient_items",
				component: IngredientItemsComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "nutrition_meal_units",
				component: NutritionMealUnitsComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "**",
				redirectTo: "corporate-management/catalog"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CatalogNutritionMealMasterRoutingModule {}
