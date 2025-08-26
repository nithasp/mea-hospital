import { Observable, of } from "rxjs";

import { DecimalPipe } from "@angular/common";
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
import { InventoryManualReceieveViewModel } from "@shared/models/view/inventory-Manual";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Injectable()
export class ManualReceiveListHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _decimalPipe: DecimalPipe
	) {}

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
				filterName$: this._translocoService.selectTranslate("manual_received_type", {}, "inventoryManual"),
				showTabs: false,
				showHeaderText: false,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("manual_received_type", {}, "inventoryManual"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("manual_received_type", {}, "inventoryManual"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "checkboxSearch",
									labelName$: this._translocoService.selectTranslate("manual_received_type", {}, "inventoryManual"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.MANUAL_RECEIVE_TYPE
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
							id: "received_no",
							displayValue$: this._translocoService.selectTranslate("received_no", {}, "inventoryManual"),
							value: "received_no"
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
		actionTemplate: TemplateRef<ElementRef<HTMLElement>>
	): any[] {
		return [
			{
				columnLabel: this._translocoService.selectTranslate("received_no", {}, "inventoryManual"),
				valueFieldPath: ["received_no"],
				fieldId: "received_no",
				width: "8px",
				minWidth: "8px",
				cellTemplate: idTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("manual_received_type", {}, "inventoryManual"),
				valueFieldPath: ["manual_received_type"],
				fieldId: "manual_received_type",
				width: "450px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("no_of_items", {}, "inventoryManual"),
				valueFieldPath: ["no_of_items"],
				fieldId: "no_of_items",
				width: "80px"
			},

			{
				columnLabel: this._translocoService.selectTranslate("total_purchase_cost", {}, "inventoryManual"),
				valueFieldPath: ["total_purchase_cost"],
				fieldId: "total_purchase_cost",
				width: "80px",
				formatter: (rowData: InventoryManualReceieveViewModel) => {
					return this.formatCurrency(rowData.total_purchase_cost);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("received_date", {}, "inventoryManual"),
				valueFieldPath: ["received_date"],
				fieldId: "received_date",
				width: "100px"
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

	private formatCurrency(value: number): string {
		const formattedValue = this._decimalPipe.transform(value, "1.2-2");
		return formattedValue ? `${formattedValue}` : "";
	}
}
