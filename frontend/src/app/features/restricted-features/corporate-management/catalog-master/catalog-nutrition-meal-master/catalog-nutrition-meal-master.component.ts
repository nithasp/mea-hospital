import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-nutrition-meal-master",
	templateUrl: "./catalog-nutrition-meal-master.component.html",
	styleUrls: ["./catalog-nutrition-meal-master.component.scss"]
})
export class CatalogNutritionMealMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;
	public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	constructor(
		private catalogMasterStateService: CatalogMasterStateService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}
	ngOnInit(): void {
		this.router.navigate(["nutrition_meal_category"], {
			queryParams: { module: CATALOG_CONFIG.NUTRITION_MEAL.key },
			relativeTo: this.route
		});
	}
	ngAfterViewInit(): void {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "category",
					path: "nutrition_meal_category",
					queryParams: { module: CATALOG_CONFIG.NUTRITION_MEAL.key }
				},
				{
					tabName: "Nutrition Value",
					path: "nutrition_meal_nutrition_value",
					queryParams: { module: CATALOG_CONFIG.NUTRITION_MEAL.key }
				},
				{
					tabName: "Ingredient Item",
					path: "nutrition_meal_ingredient_items",
					queryParams: { module: CATALOG_CONFIG.NUTRITION_MEAL.key }
				},
				{
					tabName: "Units",
					path: "nutrition_meal_units",
					queryParams: { module: CATALOG_CONFIG.NUTRITION_MEAL.key }
				}
			];
		}, 500);
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
	}
}
