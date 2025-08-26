import { Observable, of } from "rxjs";

import { ElementRef, Injectable, TemplateRef } from "@angular/core";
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
	IFiltersComboDateRange,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryStockBalanceViewModel } from "@shared/models/view/inventory-stock-balance.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryStockLevelEnum } from "@shared/enums/stock-level.enum";

@Injectable()
export class StockBalanceListHelper {
  public stockLevelEnum = InventoryStockLevelEnum;

	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _otherSetupWrapperService: InventoryMasterOtherSetupWrapperService
	) {}

	getComboFilter(): Observable<IFiltersComboConfig[]> {
		const filterConfig = [
			{
				filterName$: this._translocoService.selectTranslate("expire_date", {}, "inventoryStockBalance"),
				showTabs: false,
				tabList: [
					{
						tabName$: of(""),
						showHeaderText: true,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("expire_date", {}, "inventoryStockBalance"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.DATE_RANGE,
								filterConfig: {
									id: "dateRange",
									labelName$: of("Date Range")
								} as IFiltersComboDateRange
							}
						] as Array<IFiltersComboTabFiltersConfig>
					}
				] as Array<IFiltersComboTabListConfig>
			},
			{
				filterName$: this._translocoService.selectTranslate("abc_ved", {}, "inventoryStockBalance"),
				showTabs: false,
				showHeaderText: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("abc_ved", {}, "inventoryStockBalance"),
						showHeaderText: true,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("abc_ved", {}, "inventoryStockBalance"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "checkboxSearch",
									labelName$: this._translocoService.selectTranslate("abc", {}, "inventoryStockBalance"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.INVENTORY_ABC
										});
									}
								} as IFiltersComboCheckbox<any>
							},
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "checkboxSearch1",
									labelName$: this._translocoService.selectTranslate("ved", {}, "inventoryStockBalance"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.INVENTORY_VED
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			},
			{
				filterName$: this._translocoService.selectTranslate("item_status", {}, "inventoryStockBalance"),
				showTabs: false,
				tabList: [
					{
						tabName$: of(""),
						showHeaderText: true,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("item_status", {}, "inventoryStockBalance"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.AUTOCOMPLETE,
								filterConfig: {
									isPaginatedData: true,
									id: "itemStatus",
									isAsyncData: true,
									showSelectionCount: true,
									multiple: false,
									showCheckbox: false,
									isApiBased: true,
									isV2Apis: true,
									pageConfigV2: {
										page_no: 1,
										page_size: DEFAULT_PAGE_SIZE,
										is_active: 1
									},
									apiCallV2$: (pageConfig: any, search: string) => {
										return this._otherSetupWrapperService.getAutoCompleteItemStatusListName(pageConfig);
									}
								} as IFiltersComboAutoComplete<any>
							}
						] as Array<IFiltersComboTabFiltersConfig>
					}
				] as Array<IFiltersComboTabListConfig>
			}
		];

		return of(filterConfig);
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
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "inventoryStockBalance"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "inventoryStockBalance"),
							value: "item_name"
						},
						{
							id: "batch_no",
							displayValue$: this._translocoService.selectTranslate("batch_no", {}, "inventoryStockBalance"),
							value: "batch_no"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return filters;
	}

	getTableColumnHeaders(
		batchNumberTemplate: TemplateRef<ElementRef<HTMLElement>>,
		minMaxTemplate: TemplateRef<ElementRef<HTMLElement>>,
		reorderTemplate: TemplateRef<ElementRef<HTMLElement>>,
		viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		activeStatusTemplate: TemplateRef<ElementRef<HTMLElement>>
	): any[] {
		return [
			{
				columnLabel: this._translocoService.selectTranslate("item_id", {}, "inventoryStockBalance"),
				valueFieldPath: ["item_id"],
				fieldId: "itemId",
				width: "15%",
				sortable: true,
				hide: false,
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "inventoryStockBalance"),
				valueFieldPath: ["item_name"],
				fieldId: "itemName",
				width: "15%",
				sortable: true,
				show: true,
				hide: false,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("du", {}, "inventoryStockBalance"),
				valueFieldPath: ["dispensing_unit"],
				fieldId: "du",
				width: "15%",
				sortable: true,
				hide: false,
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "inventoryStockBalance"),
				valueFieldPath: ["batch_no"],
				fieldId: "batchNo",
				width: "15%",
				show: true,
				hide: false,
				cellTemplate: batchNumberTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("stock_remaining_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["stock_remaining_quantity"],
				fieldId: "stockRemainingQty",
				width: "15%",
				sortable: true,
				hide: false,
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("avg_stock_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["avg_stock_quantity"],
				fieldId: "avgStockQty",
				width: "15%",
				sortable: true,
				hide: false,
				show: true,
				disabled: true,
        formatter(rowData: any, colDef: any) {
          return rowData.stock_level_name !== InventoryStockLevelEnum.MANUAL ?  rowData.avg_usage_per_month : '-';
        }
			},
			{
				columnLabel: this._translocoService.selectTranslate("institution_remaining", {}, "inventoryStockBalance"),
				valueFieldPath: ["institution_remaining"],
				fieldId: "institutionRemaining",
				width: "15%",
				sortable: true,
				hide: false,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("cost", {}, "inventoryStockBalance"),
				valueFieldPath: ["cost"],
				fieldId: "cost",
				width: "15%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("total_amount_baht", {}, "inventoryStockBalance"),
				valueFieldPath: ["total_amount"],
				fieldId: "totalAmount",
				width: "15%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("min_max_level", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "minMaxLevel",
				width: "15%",
				show: true,
				hide: false,
				cellTemplate: minMaxTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("reorder", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "reorder",
				width: "15%",
				show: false,
				hide: true,
				cellTemplate: reorderTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("outstanding_po_pr", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "outstandingPoPr",
				width: "15%",
				show: false,
				hide: true,
				formatter: (rowData: InventoryStockBalanceViewModel) => {
					return `${rowData?.out_stand_po} / ${rowData?.out_stand_pr}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("outstanding_tr", {}, "inventoryStockBalance"),
				valueFieldPath: ["out_stand_tr"],
				fieldId: "outstandingTr",
				width: "15%",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("abc_ved", {}, "inventoryStockBalance"),
				valueFieldPath: ["abcVed"],
				fieldId: "abcVen",
				width: "15%",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("location", {}, "inventoryStockBalance"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "15%",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("active_status", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "activeStatus",
				width: "15%",
				show: true,
				hide: false,
				disabled: true,
				cellTemplate: activeStatusTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_status", {}, "inventoryStockBalance"),
				valueFieldPath: ["item_status_name"],
				fieldId: "itemStatus",
				width: "15%",
				show: true,
				hide: false,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				class: "align-middle",
				pinned: "right",
				hide: false,
				show: true,
				disabled: true,
				cellTemplate: viewActionTemplate
			}
		];
	}
}
