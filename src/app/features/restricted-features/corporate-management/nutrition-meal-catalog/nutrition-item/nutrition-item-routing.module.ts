import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { NutritionItemComponent } from "./nutrition-item.component";
import { NutritionCreateComponent } from "./nutrition-create/nutrition-create.component";
import { NutritionListComponent } from "./nutrition-list/nutrition-list.component";
import { NutritionItemPricingComponent } from "./nutrition-item-pricing/nutrition-item-pricing.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";



const routes: Routes = [
	{
		path: "",
		component: NutritionItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_NUTRITION_MEAL_ITEM
		},
		children: [
			{
				path: "",
				component: NutritionListComponent
			},
			{
				path: "create",
				component: NutritionCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
      {
        path: "pricing",
        component: NutritionItemPricingComponent,
        canDeactivate: [ConfirmationGuard]

      },
      {
        path: "pricing/:id",
        component: NutritionItemPricingComponent,
        canDeactivate: [ConfirmationGuard]

      },
      {
				path: "edit/:id",
				component: NutritionCreateComponent,
        canDeactivate: [ConfirmationGuard]

			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class NutritionItemRoutingModule {}
