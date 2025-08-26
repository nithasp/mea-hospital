import { of, Subscription } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class FilterSummaryComboHelper {
	private subscription: Subscription;
	constructor(
		private translocoService: TranslocoService,
		private nutritionItemService: NutritionItemWrapperService,
		private opdWrapperService: OpdWrapperService,
		private pharmacyCatalogWrapperService: CorpPharmacyCatalogWrapperService
	) {}


  public unitNutritionCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 100,
		search_in: "category_name",
		module: "nutrition_meal",
		is_active: 1
	};

	public checkboxFilter = {
		filterName$: this.translocoService.selectTranslate("meal_group", {}, "nutritionMeal"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("meal_group", {}, "nutritionMeal"),
				showHeaderText: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "meal_group",
							labelName$: this.translocoService.selectTranslate("meal_group", {}, "nutritionMeal"),
							isPaginatedData: true,
							isAsyncData: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) => this.nutritionItemService.getMealGroup()
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public groupOthers = {
		filterName$: this.translocoService.selectTranslate("ward", {}, "nutritionMeal"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("ward"),
				headerText$: this.translocoService.selectTranslate("ward", {}, "nutritionMeal"),
				showHeaderText: true,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "ward",
							isPaginatedData: false,
							isAsyncData: false,
							multiple: true,
							isSeacrchAble: true,
							options: this.nutritionItemService.getWardListAutoCompleteFilter({page_no: 1,page_size: 100})
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public groupOthers2 = {
		filterName$: this.translocoService.selectTranslate("nutrition_category", {}, "nutritionMeal"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("nutrition_category"),
				headerText$: this.translocoService.selectTranslate("nutrition_category", {}, "nutritionMeal"),
				showHeaderText: true,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "nutrition_category",
							isPaginatedData: false,
							isAsyncData: false,
							multiple: true,
							isSeacrchAble: true,
							options: this.nutritionItemService.getCategoryForAutoCompleteFilter(this.unitNutritionCategoryFilter)
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
