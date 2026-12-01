import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "nutrition-meal"
	},
	{
		path: SUB_MENU_ROUTES.nutritionMealPrepareAndServe,
		loadChildren: () => import("./prepare-serve-meal/prepare-serve-meal.module").then(m => m.PrepareServeMealModule),
		canActivate: [ngxPermissionsGuard]
	},
  {
		path: SUB_MENU_ROUTES.nutritionMealRawMaterialExpense,
		loadChildren: () => import("./raw-material-expense/raw-material-expense.module").then(m => m.RawMaterialExpenseModule),
		canActivate: [ngxPermissionsGuard]
	},
	{ path: "**", redirectTo: "" }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class NutritionMealRoutingModule {}
