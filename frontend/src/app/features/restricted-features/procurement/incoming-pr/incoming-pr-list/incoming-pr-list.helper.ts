import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { ProcurementIncomingPrListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { PrStatusEnum } from "@shared/enums/pr-status.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboDateRange,
	IFiltersComboExactDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { ProcurementIncomingPrViewModel } from "@shared/models/view/procurement-incoming-pr.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, map, Observable, of } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { getCurrentDepartment, getCurrentNursingStation } from "@shared/functions";

@Injectable()
export class IncomingPrListHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _inventoryMasterStockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices
	) {}

	getTableColumnHeaders(
		incomingPrStatus: ProcurementIncomingPrListTypeEnum
	): Array<ITableColumn<ProcurementIncomingPrViewModel>> {
		const columns: Array<ITableColumn<ProcurementIncomingPrViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("pr_no", {}, "procurement"),
				fieldId: "pr_no"
			},
			{
				columnLabel: this._translocoService.selectTranslate("pr_type", {}, "procurement"),
				valueFieldPath: ["pr_type"],
				fieldId: "pr_type"
			},
			{
				columnLabel: this._translocoService.selectTranslate("create_date", {}, "procurement"),
				valueFieldPath: ["created_at"],
				fieldId: "create_date"
			},
			{
				columnLabel: this._translocoService.selectTranslate("stock_name", {}, "procurement"),
				valueFieldPath: ["stock", "stock_name"],
				fieldId: "stock_name"
			},
			{
				columnLabel: this._translocoService.selectTranslate("cost_center", {}, "procurement"),
				valueFieldPath: ["stock", "cost_center"],
				fieldId: "cost_center"
			},
			{
				columnLabel: this._translocoService.selectTranslate("pr_status", {}, "procurement"),
				fieldId: "pr_status"
			},
			{
				columnLabel: this._translocoService.selectTranslate("vendor_name", {}, "procurement"),
				fieldId: "vendor_names"
			},
			{
				columnLabel: this._translocoService.selectTranslate("pr_amount", {}, "procurement"),
				valueFieldPath: ["pr_amount"],
				fieldId: "pr_amount"
			}
		];

		if (incomingPrStatus === ProcurementIncomingPrListTypeEnum.COMPLETED) {
			columns.push({
				columnLabel: this._translocoService.selectTranslate("po_no", {}, "procurement"),
				valueFieldPath: ["po_no"],
				fieldId: "po_no"
			});
			columns.push({
				columnLabel: this._translocoService.selectTranslate("pr_note", {}, "procurement"),
				fieldId: "pr_note"
			});
		} else {
			columns.push({
				columnLabel: this._translocoService.selectTranslate("pr_note", {}, "procurement"),
				fieldId: "pr_note"
			});
			columns.push({
				columnLabel: this._translocoService.selectTranslate("action", {}, "procurement"),
				fieldId: "action"
			});
		}

		return columns;
	}

	getPageFilterCompactConfig(incomingPrStatus: ProcurementIncomingPrListTypeEnum): Array<IFilterConfig> {
		const configs: Array<IFilterConfig> = [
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
							id: "pr_no",
							displayValue$: this._translocoService.selectTranslate("pr_no", {}, "procurement"),
							value: "pr_no"
						},
						{
							id: "item_id",
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "procurement"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "procurement"),
							value: "item_name"
						},
						{
							id: "erp_group_id",
							displayValue$: this._translocoService.selectTranslate("erp_group_id", {}, "procurement"),
							value: "erp_group_id"
						},
						{
							id: "vendor_id",
							displayValue$: this._translocoService.selectTranslate("vendor_id", {}, "procurement"),
							value: "vendor_id"
						},
						{
							id: "vendor_name",
							displayValue$: this._translocoService.selectTranslate("vendor_name", {}, "procurement"),
							value: "vendor_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		if (incomingPrStatus === ProcurementIncomingPrListTypeEnum.COMPLETED) {
			(configs.at(0)?.config as IFilterGroupSelectSearchConfig).items.splice(1, 0, {
				id: "po_no",
				displayValue$: this._translocoService.selectTranslate("po_no", {}, "procurement"),
				value: "po_no"
			} as any);
		}

		return configs;
	}

	getComboFilter(
		cdr: ChangeDetectorRef,
		incomingPrStatus: ProcurementIncomingPrListTypeEnum,
		prStatusEnumData: AutoCompleteOption<any>[]
	): Observable<IFiltersComboConfig[]> {
		const filterConfig = [
			{
				filterName$: this._translocoService.selectTranslate("pr_date", {}, "procurement"),
				showTabs: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("exact_date", {}, "procurement"),
						headerText$: this._translocoService.selectTranslate("exact_date", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.EXACT_DATE,
								filterConfig: {
									id: "exact_date",
									labelName$: this._translocoService.selectTranslate("select_date", {}, "procurement"),
									placeholderName$: this._translocoService.selectTranslate("select_date", {}, "procurement"),
									hasPlaceholder: true
								} as IFiltersComboExactDate
							}
						] as Array<IFiltersComboTabFiltersConfig>
					},
					{
						tabName$: this._translocoService.selectTranslate("date_range", {}, "procurement"),
						headerText$: this._translocoService.selectTranslate("date_range", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.DATE_RANGE,
								filterConfig: {
									id: "date_range",
									labelName$: this._translocoService.selectTranslate("select_date_range", {}, "procurement"),
									placeholderName$: this._translocoService.selectTranslate("select_date_range", {}, "procurement"),
									dateRangePlaceholder: {
										startDate$: this._translocoService.selectTranslate("start_date", {}, "procurement"),
										endDate$: this._translocoService.selectTranslate("end_date", {}, "procurement")
									},
									hasPlaceholder: true
								} as IFiltersComboDateRange
							}
						] as Array<IFiltersComboTabFiltersConfig>
					}
				] as Array<IFiltersComboTabListConfig>
			},
			{
				filterName$: this._translocoService.selectTranslate("stock_name", {}, "procurement"),
				showTabs: false,
				tabList: [
					{
						tabName$: of(""),
						headerText$: of(""),
						showHeaderText: false,
						showSelectionCount: false,
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.AUTOCOMPLETE,
								filterConfig: {
									id: "stock_id",
									labelName$: this._translocoService.selectTranslate("stock_name", {}, "procurement"),
									multiple: false,
									isSearchable: true,
									isApiBased: true,
									isV2Apis: true,
									pageConfigV2: {
										page_no: 1,
										page_size: DEFAULT_PAGE_SIZE,
										is_active: 1
									},
									apiCallV2$: (pageConfig: any) => {
										pageConfig.department_uuid = [getCurrentDepartment()];
										pageConfig.station_uuid = [getCurrentNursingStation()];

										return this._inventoryMasterStockOverviewWrapperServices
											.getStockListAutoCompeleteOptionsByName(pageConfig)
											.pipe(finalize(() => cdr.markForCheck()));
									}
								} as any as IFiltersComboAutoComplete<any>
							}
						] as Array<IFiltersComboTabFiltersConfig>
					}
				] as Array<IFiltersComboTabListConfig>
			},
			{
				filterName$: this._translocoService.selectTranslate("cost_center", {}, "procurement"),
				showTabs: false,
				tabList: [
					{
						tabName$: of(""),
						headerText$: of(""),
						showHeaderText: false,
						showSelectionCount: false,
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.AUTOCOMPLETE,
								filterConfig: {
									id: "cost_center",
									labelName$: this._translocoService.selectTranslate("cost_center", {}, "procurement"),
									multiple: false,
									isSearchable: true,
									isApiBased: true,
									isV2Apis: true,
									pageConfigV2: {
										page_no: 1,
										page_size: DEFAULT_PAGE_SIZE
									},
									apiCallV2$: (pageConfig: any) => {
										return of([]).pipe(finalize(() => cdr.markForCheck()));
									}
								} as any as IFiltersComboAutoComplete<any>
							}
						] as Array<IFiltersComboTabFiltersConfig>
					}
				] as Array<IFiltersComboTabListConfig>
			},
			{
				filterName$: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
				showTabs: false,
				showHeaderText: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "inventory_type",
									labelName$: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.INVENTORY_TYPE
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			},
			{
				filterName$: this._translocoService.selectTranslate("pr_type", {}, "procurement"),
				showTabs: false,
				showHeaderText: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("pr_type", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("pr_type", {}, "procurement"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "pr_type",
									labelName$: this._translocoService.selectTranslate("pr_type", {}, "procurement"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.PR_TYPE
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			},
			{
				filterName$: this._translocoService.selectTranslate("priority", {}, "procurement"),
				showTabs: false,
				showHeaderText: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("priority", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("priority", {}, "procurement"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "priority",
									labelName$: this._translocoService.selectTranslate("priority", {}, "procurement"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return this._sharedWrapperService.getEnumTypeComboFilter({
											enum_type: EnumTypesApiEnum.INVENTORY_PRIORITY
										});
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			}
		];

		if (incomingPrStatus === ProcurementIncomingPrListTypeEnum.COMPLETED) {
			filterConfig.push({
				filterName$: this._translocoService.selectTranslate("status", {}, "procurement"),
				showTabs: false,
				showHeaderText: true,
				tabList: [
					{
						tabName$: this._translocoService.selectTranslate("status", {}, "procurement"),
						showHeaderText: false,
						showSelectionCount: false,
						headerText$: this._translocoService.selectTranslate("status", {}, "procurement"),
						tabFiltersConfig: [
							{
								filterType: FiltersComboEnum.GROUP_CHECKBOX,
								filterConfig: {
									id: "pr_status",
									labelName$: this._translocoService.selectTranslate("status", {}, "procurement"),
									isPaginatedData: false,
									isAsyncData: false,
									showSelectionCount: true,
									multiple: true,
									isSeacrchAble: false,
									dataObs$: () => {
										return of(prStatusEnumData).pipe(
											map(res =>
												res.filter(
													element =>
														element.label === PrStatusEnum.CANCELED || element.label === PrStatusEnum.PO_GENERATED
												)
											)
										);
									}
								} as IFiltersComboCheckbox<any>
							}
						]
					}
				]
			});
		}

		return of(filterConfig);
	}
}
