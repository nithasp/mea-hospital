import { of } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";

@Injectable()
export class FilterComboHelper {
	constructor(
		private translocoService: TranslocoService,
		private pharmacyCatalogWrapperService: CorpPharmacyCatalogWrapperService,
		private NutritionItemService: NutritionItemWrapperService,
	) {}

  public unitNutritionCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 100,
		search_in: "category_name",
		module: "nutrition_meal",
		is_active: 1
	};

	public dateTypeFilter = {
		filterName$: this.translocoService.selectTranslate("filter_date_type", {}, "corpCatalogMaster"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "startDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "corpCatalogMaster"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "corpCatalogMaster"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "corpCatalogMaster")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "corpCatalogMaster"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "corpCatalogMaster"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "corpCatalogMaster")
										}
									}
								}
							]
						} as IFiltersComboGroupDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		]
	};

	public checkboxFilter = {
		filterName$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "dosage_form",
							labelName$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getDosageFormForFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};


	public roomGrade = {
		filterName$: this.translocoService.selectTranslate("room_grade", {}, "corpCatalogMaster"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("room_grade", {}, "corpCatalogMaster"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("room_grade", {}, "corpCatalogMaster"),
							isPaginatedData: true,
							id: "room_grade",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getStrengthUnitFormForFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public nutritionCategory = {
		filterName$: this.translocoService.selectTranslate("nutrition_category", {}, "corpCatalogMaster"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Others"),
				headerText$: this.translocoService.selectTranslate("nutrition_category", {}, "corpCatalogMaster"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
          {
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "category",
							labelName$: this.translocoService.selectTranslate("category", {}, "corpCatalogMaster"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.NutritionItemService.getCategoryForAutoCompleteFilter(this.unitNutritionCategoryFilter)
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "sub_category",
							labelName$: this.translocoService.selectTranslate("sub_category", {}, "corpCatalogMaster"),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
                            isDependent: true,
                            dependentId: "category",
                            isSearchable: false,
							showSelectionCount: true,
							dataObs$: (pageConfig: any, search: string) => this.NutritionItemService.getAuoCompleteSubCategory({ parent_id: pageConfig.category })
						} as any as IFiltersComboAutoComplete<any>
					},
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
