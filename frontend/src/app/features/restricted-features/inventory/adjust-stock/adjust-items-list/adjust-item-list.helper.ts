import { ElementRef, Injectable, TemplateRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboAutoComplete, IFiltersComboCheckbox, IFiltersComboConfig, IFiltersComboDateRange, IFiltersComboTabFiltersConfig, IFiltersComboTabListConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryStockBalanceViewModel } from "@shared/models/view/inventory-stock-balance.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { Observable, of } from "rxjs";





@Injectable()
export class AdjustStockItemListHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
	) {}

	getComboFilter(): Observable<IFiltersComboConfig[]> {
				const filterConfig = [					
					{
						filterName$: this._translocoService.selectTranslate("inventory_active_type", {}, "inventoryAdjustStock"),
						showTabs: false,
            showHeaderText: true,
						tabList: [
							{
								tabName$: this._translocoService.selectTranslate("inventory_active_type", {}, "inventoryAdjustStock"),
								showHeaderText: false,
								showSelectionCount: false,
								headerText$: this._translocoService.selectTranslate("inventory_active_type", {}, "inventoryAdjustStock"),
								tabFiltersConfig: [
                  { 
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      id: "inventory_type",
                      labelName$: this._translocoService.selectTranslate("inventory_type", {}, "inventoryAdjustStock"),
                      isPaginatedData: false,
                      isAsyncData: false,
                      showSelectionCount: true,
                      multiple: true,
                      isSeacrchAble: false,
                      dataObs$: () =>{
                        return this._sharedWrapperService.getEnumTypeComboFilter({
                          enum_type : EnumTypesApiEnum.INVENTORY_TYPE
                        })
                      }
                    } as IFiltersComboCheckbox<any>                 
                  },
                  {
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      id: "is_active_in_stock",
                      labelName$:  this._translocoService.selectTranslate("active_item", {}, "inventoryAdjustStock"),
                      isPaginatedData: false,
                      isAsyncData: false,
                      showSelectionCount: true,
                      multiple: true,
                      isSeacrchAble: false,
                      dataObs$: (pageConfig: any, search: string) =>
                        of([
                          { label: "Active", value: 1, checked: false },
                          { label: "InActive", value: 0, checked: false },                          
                        ])
                    } as IFiltersComboCheckbox<any>
                  }
								]
							}
						]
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
							id: "itemId",
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "inventoryAdjustStock"),
							value: "itemId"
						},
						{
							id: "itemName",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "inventoryAdjustStock"),
							value: "itemName"
						},
						{
							id: "batchNo",
							displayValue$: this._translocoService.selectTranslate("batch_no", {}, "inventoryAdjustStock"),
							value: "batchNo"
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
				valueFieldPath: null,
				fieldId: "batchNo",
				width: "15%",
				show: false,
				hide: true,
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
        disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("institution_remaining", {}, "inventoryStockBalance"),
				valueFieldPath: ["institution_remaining"],
				fieldId: "institutionRemaining",
				width: "15%",
				sortable: true,
				hide: false,
				show: true,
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
        formatter : (rowData: InventoryStockBalanceViewModel ) => {
          return `${rowData?.out_stand_po} / ${rowData?.out_stand_pr}`
        }
			},
      {
				columnLabel: this._translocoService.selectTranslate("outstanding_tr", {}, "inventoryStockBalance"),
				valueFieldPath: ["out_stand_tr"], 
				fieldId: "outstandingTr",
				width: "15%",
				show: false,
				hide: true,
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
        disabled: true,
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