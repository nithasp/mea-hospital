import { catchError, EMPTY, Observable, of, tap, throwError } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryMasterSubCategoryViewModel } from "@shared/models/view/inventory-master-category.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { Router } from "@angular/router";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class InventoryItemListHelper {
	public inventoryTypeEnum = InventoryTypeEnum;
	public categoryFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
    search_in: "category_name",
		module: "inventory",
		type: "Inventory Category"
	};

	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		public router: Router
	) {
	}

	getTableColumnHeaders(): Array<any> {
		const columns: Array<any> = [
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "20%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("category", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["category", "category_name"],
				fieldId: "category",
				width: "12%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("sub_category", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["sub_category", "category_name"],
				fieldId: "sub_category",
				width: "12%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("dispensing_unit", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["dispensing_unit", "unit_english"],
				fieldId: "dispensingUnit",
				width: "5%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("stock_status", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["stock_status", "name"],
				fieldId: "stockStatus",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("status", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["status_label"],
				fieldId: "status_label",
				width: "8%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("start_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "inventoryMasterInventoryItem"),
				fieldId: "action",
				width: "80px",
				pinned: "right"
			}
		];

		return columns;
	}

	getFilterConfigSearch(): Array<IFilterConfig> {
		const filters: Array<IFilterConfig> = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "item_id",
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "inventoryMasterInventoryItem"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "inventoryMasterInventoryItem"),
							value: "item_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return filters;
	}

	public getComboFilter(currentPageName: string): Observable<IFiltersComboConfig[]> {
		const dateFilter: IFiltersComboConfig = {
			filterName$: this._translocoService.selectTranslate("start_date", {}, "inventoryMasterInventoryItem"),
			showTabs: false,
			tabList: [
				{
					tabName$: of(""),
					showHeaderText: true,
					showSelectionCount: true,
					headerText$: this._translocoService.selectTranslate("start_date", {}, "inventoryMasterInventoryItem"),
					tabFiltersConfig: [
						{
							filterType: FiltersComboEnum.GROUP_DATE,
							filterConfig: {
								id: "group_date",
								labelName$: of(""),
								hasPlaceholder: true,
								placeholderName$: of(""),
								changeType: "submit",
								displayType: "radio",
								items: [
									{
										id: "groupAll",
										displayValue$: this._translocoService.selectTranslate("all", {}, "inventoryMasterInventoryItem"),
										data: {
											label$: this._translocoService.selectTranslate("date_range", {}, "inventoryMasterInventoryItem"),
											type: "date-range",
											dateRangePlaceholder: {
												startDate$: this._translocoService.selectTranslate(
													"start_date",
													{},
													"inventoryMasterInventoryItem"
												),
												endDate$: this._translocoService.selectTranslate("end_date", {}, "inventoryMasterInventoryItem")
											}
										}
									},
									{
										id: "groupDateRange",
										displayValue$: this._translocoService.selectTranslate(
											"date_range",
											{},
											"inventoryMasterInventoryItem"
										),
										data: {
											label$: this._translocoService.selectTranslate("date_range", {}, "inventoryMasterInventoryItem"),
											type: "date-range",
											dateRangePlaceholder: {
												startDate$: this._translocoService.selectTranslate(
													"start_date",
													{},
													"inventoryMasterInventoryItem"
												),
												endDate$: this._translocoService.selectTranslate("end_date", {}, "inventoryMasterInventoryItem")
											}
										}
									}
								]
							} as IFiltersComboGroupDate
						}
					] as Array<IFiltersComboTabFiltersConfig>
				}
			] as Array<IFiltersComboTabListConfig>
		};
		const inventoryCategoryFilter: IFiltersComboConfig = {
			filterName$: this._translocoService.selectTranslate("inventory_category", {}, "inventoryMasterInventoryItem"),
			showTabs: false,
			tabList: [
				{
					tabName$: of(""),
					headerText$: this._translocoService.selectTranslate("inventory_category", {}, "inventoryMasterInventoryItem"),
					showHeaderText: false,
					showSelectionCount: false,
					tabFiltersConfig: [
						{
							filterType: FiltersComboEnum.AUTOCOMPLETE,
							filterConfig: {
								id: "category_item_id",
								labelName$: this._translocoService.selectTranslate("category", {}, "inventoryMasterInventoryItem"),
								isSearchable: true,
								isApiBased: true,
								isV2Apis: true,
								multiple: false,
								isDependent: false,
								pageConfigV2: this.categoryFilter,
								apiCallV2$: (pageConfig: ICommonFiltersV2) => {
                  pageConfig.is_active = this.categoryFilter.is_active;

									if (currentPageName == this.inventoryTypeEnum.MEDICINE.toLowerCase()) {
										(pageConfig.module = "pharmacy"), (delete pageConfig.type);
									} else if (currentPageName == this.inventoryTypeEnum.SUPLLY.toLowerCase()) {
										(pageConfig.module = "supply"), (delete pageConfig.type);
									} else if (currentPageName == this.inventoryTypeEnum.CONSUMABLE.toLowerCase()) {
										(pageConfig.module = "consumable"), (delete pageConfig.type);
									} else {
                    (pageConfig.module = this.categoryFilter.module), (pageConfig.type = this.categoryFilter.type);
									}
									return this._sharedWrapperService.getCategoriesAutoCompleteOptions(pageConfig);
								}
							} as any as IFiltersComboAutoComplete<any>
						},
						{
							filterType: FiltersComboEnum.AUTOCOMPLETE,
							filterConfig: {
								id: "sub_category_id",
								labelName$: this._translocoService.selectTranslate("sub_category", {}, "inventoryMasterInventoryItem"),
								isV2Apis: true,
								isApiBased: true,
								multiple: false,
								isDependent: true,
								dependentId: "category_item_id",
								isSearchable: false,
								showSelectionCount: true,
								pageConfigV2: {
									page_no: 1,
									page_size: DEFAULT_PAGE_SIZE,
									is_active: 1
								},
								apiCallV2$: (pageConfig: ICommonFiltersV2 | any) => {
									if (!pageConfig.category_item_id) {
										return EMPTY;
									}

                  return this._sharedWrapperService.getSubcategoriesAutoCompleteOptions({
										is_active: 1,
										parent_id: Number(pageConfig.category_item_id)
									});
								}
							} as any as IFiltersComboAutoComplete<InventoryMasterSubCategoryViewModel>
						}
					] as Array<IFiltersComboTabFiltersConfig>
				}
			] as Array<IFiltersComboTabListConfig>
		};

		const stockStatusFilter: IFiltersComboConfig = {
			filterName$: this._translocoService.selectTranslate("stock_status", {}, "inventoryMasterInventoryItem"),
			showTabs: false,
			tabList: [
				{
					tabName$: of(""),
					headerText$: this._translocoService.selectTranslate("stock_status", {}, "inventoryMasterInventoryItem"),
					showHeaderText: false,
					showSelectionCount: false,
					tabFiltersConfig: [
						{
							filterType: FiltersComboEnum.GROUP_CHECKBOX,
							filterConfig: {
								labelName$: this._translocoService.selectTranslate("stock_status", {}, "inventoryMasterInventoryItem"),
								isPaginatedData: true,
								id: "stock_status",
								isAsyncData: true,
								showSelectionCount: true,
								multiple: false,
								selectedColor: "accent",
								dataObs$: () => {
									return this._sharedWrapperService.getEnumTypeComboFilter({
										enum_type: EnumTypesApiEnum.STOCK_STATUS
									});
								}
							} as IFiltersComboCheckbox<any>
						}
					] as Array<IFiltersComboTabFiltersConfig>
				}
			] as Array<IFiltersComboTabListConfig>
		};
		const filters: Array<IFiltersComboConfig> = [dateFilter, inventoryCategoryFilter, stockStatusFilter];

		return of(filters);
	}
}
