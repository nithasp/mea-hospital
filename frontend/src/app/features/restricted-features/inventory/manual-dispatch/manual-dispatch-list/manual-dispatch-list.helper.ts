import { Observable, of } from "rxjs";

import { ElementRef, Injectable, TemplateRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboDateRange,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Injectable()
export class ManualDispatchListHelper {
	constructor(private _translocoService: TranslocoService, private _sharedWrapperService: SharedWrapperService) {}

	getComboFilter(): Observable<IFiltersComboConfig[]> {
		const filterConfig = [
			{
				filterName$: this._translocoService.selectTranslate("received_date", {}, "inventoryManual"),
				showTabs: false,
				tabList: [
					{
						tabName$: of(""),
						showHeaderText: true,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("received_date", {}, "inventoryManual"),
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
				filterName$: this._translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryManual"),
				showTabs: false,
				showHeaderText: false,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryManual"),
						showHeaderText: true,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryManual"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "manualDispatchType",
									labelName$: this._translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryManual"),
									isPaginatedData: false,
									isAsyncData: true,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TYPE
										});
									}
								} as IFiltersComboCheckbox<any>
							},
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "manualDispatchToStockType",
									labelName$: this._translocoService.selectTranslate(
										"manual_dispatch_to_stock_type",
										{},
										"inventoryManual"
									),
									isPaginatedData: false,
									isAsyncData: true,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TO_STOCK_TYPE
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			},
			{
				filterName$: this._translocoService.selectTranslate("priority", {}, "inventoryManual"),
				showTabs: false,
				showHeaderText: false,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("priority", {}, "inventoryManual"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("priority", {}, "inventoryManual"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "priority",
									labelName$: this._translocoService.selectTranslate("priority", {}, "inventoryManual"),
									isPaginatedData: false,
									isAsyncData: true,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_PRIORITY
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			},
			{
				filterName$: this._translocoService.selectTranslate("status", {}, "inventoryManual"),
				showTabs: false,
				showHeaderText: false,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("status", {}, "inventoryManual"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("status", {}, "inventoryManual"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "status",
									labelName$: this._translocoService.selectTranslate("status", {}, "inventoryManual"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_STATUS
										});
									}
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
							id: "dispatch_no",
							displayValue$: this._translocoService.selectTranslate("dispatch_no", {}, "inventoryManual"),
							value: "dispatch_no"
						},
						{
							id: "dispatch_to",
							displayValue$: this._translocoService.selectTranslate("to", {}, "inventoryManual"),
							value: "dispatch_to"
						},
						{
							id: "item_id",
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "inventoryManual"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "inventoryManual"),
							value: "item_name"
						},
						{
							id: "total_items",
							displayValue$: this._translocoService.selectTranslate("no_of_items", {}, "inventoryManual"),
							value: "total_items"
						},
						{
							id: "ref_receive_no",
							displayValue$: this._translocoService.selectTranslate("ref_received_no", {}, "inventoryManual"),
							value: "ref_receive_no"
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
		idTemplate: TemplateRef<ElementRef<HTMLElement>>,
		statusTemplate: TemplateRef<ElementRef<HTMLElement>>,
		actionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		totalPurchaseTemplate: TemplateRef<ElementRef<HTMLElement>>
	): any[] {
		return [
			{
				columnLabel: this._translocoService.selectTranslate("destination_stock", {}, "inventoryManual"),
				valueFieldPath: ["destination_stock_detail"],
				fieldId: "destination_stock_detail",
				width: "8px",
				minWidth: "8px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("dispatch_no", {}, "inventoryManual"),
				valueFieldPath: ["dispatch_no"],
				fieldId: "dispatch_no",
				width: "120px",
				cellTemplate: idTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryManual"),
				valueFieldPath: ["manual_dispatch_type"],
				fieldId: "manual_dispatch_type",
				width: "450px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("no_of_items", {}, "inventoryManual"),
				valueFieldPath: ["total_items"],
				fieldId: "total_items",
				width: "100px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("purchase_cost", {}, "inventoryManual"),
				valueFieldPath: null,
				fieldId: "purchase_cost",
				width: "100px",
				cellTemplate: totalPurchaseTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("status", {}, "inventoryManual"),
				valueFieldPath: ["item_status"],
				fieldId: "item_status",
				width: "100px",
				cellTemplate: statusTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("dispatch_date", {}, "inventoryManual"),
				valueFieldPath: ["created_at"],
				fieldId: "received_date",
				width: "120px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "inventoryManual"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: actionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}
}
