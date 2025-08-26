import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { CardComponent } from "@ui/cards/card/card.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { ButtonComponent } from "../../../../../ui/button/button.component";
import { InputSlideToggleComponent } from "../../../../../ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "../../../../../ui/controls/input-text/input-text.component";
import { SelectComponent } from "../../../../../ui/controls/select/select.component";
import { IconComponent } from "../../../../../ui/icon/icon.component";
import { GenericTableModule } from "../../../../../ui/tables/generic-table/generic-table.module";
import { UnitTableFormComponent } from "../shared/unit-table-form/unit-table-form.component";

import { IngredientItemsComponent } from "./ingredient-items/ingredient-items.component";
import { NutritionMealUnitsComponent } from "./nutrition-meal-units/nutrition-meal-units.component";
import { NutritionValueComponent } from "./nutrition-value/nutrition-value.component";
import { CatalogNutritionMealMasterComponent } from "./catalog-nutrition-meal-master.component";
import { CatalogNutritionMealMasterRoutingModule } from "./catalog-nutrition-meal-master-routing.module";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";

@NgModule({
	providers: [ConfirmationGuard],
	declarations: [
		CatalogNutritionMealMasterComponent,
		NutritionValueComponent,
		IngredientItemsComponent,
		NutritionMealUnitsComponent
	],
	imports: [
		CommonModule,
		CatalogNutritionMealMasterRoutingModule,
		UnitTableFormComponent,
		CardComponent,
		TabLinksModule,
		LoaderContentComponent,
		TranslocoModule,
		GenericTableModule,
		IconComponent,
		ButtonComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		SelectComponent,
    PageFiltersComponent
	]
})
export class CatalogNutritionMealMasterModule {}
