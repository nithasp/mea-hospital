import { EMPTY, of } from "rxjs";

import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { getCurrentDateTime } from "@shared/functions";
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

@Injectable()
export class POListListingHelper {
	constructor(
		private translocoService: TranslocoService,
		private _cdr: ChangeDetectorRef,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {}

	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("order_date", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("po_order_date", {}, "procurementPoList"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "orderDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "procurementPoList"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "procurementPoList"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "procurementPoList")
									},
									defaultValue: getCurrentDateTime("YYYY-MM-DD")
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("select_date_range", {}, "procurementPoList"),
									data: {
										label$: this.translocoService.selectTranslate("select_date_range", {}, "procurementPoList"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "procurementPoList"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "procurementPoList")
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

	public inventoryCategoryFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("inventory_category", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("inventory_category", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "category_item_id",
							labelName$: this.translocoService.selectTranslate("category", {}, "procurementPoList"),
							isSearchable: false,
							isApiBased: true,
							isV2Apis: true,
							multiple: false,
							isDependent: false,
							pageConfigV2: {
								page_no: 1,
								page_size: DEFAULT_PAGE_SIZE
							},
							apiCallV2$: (pageConfig: any) => {
								pageConfig.is_active = 1;
								pageConfig.search_in = "category_name";
								pageConfig.module = "inventory";
								pageConfig.type = "Inventory Category";

								return this.sharedWrapperService.getCategoriesAutoCompleteOptions(pageConfig);
							}
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "sub_category_id",
							labelName$: this.translocoService.selectTranslate("sub_category", {}, "procurementPoList"),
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
							apiCallV2$: (pageConfig: any) => {
								if (!pageConfig.category_item_id) {
									return EMPTY;
								}
								return this.sharedWrapperService.getSubcategoriesAutoCompleteOptions(pageConfig.category_item_id);
							}
						} as any as IFiltersComboAutoComplete<InventoryMasterSubCategoryViewModel>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public inventoryTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("inventory_type", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("inventory_type", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "inventoryType",
							labelName$: this.translocoService.selectTranslate("inventory_type", {}, "inventoryAdjustStock"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							isSeacrchAble: false,
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public poTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("po_type", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("po_type", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "po_type",
							labelName$: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public priorityFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("priority", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("priority", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "priority",
							labelName$: this.translocoService.selectTranslate("priority", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PRIORITY
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public pendingStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("po_status", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("po_status", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "po_status",
							labelName$: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_STATUS
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public completeStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("po_status", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("po_status", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "po_status",
							labelName$: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_STATUS
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public createdByFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("created_by", {}, "procurementPoList"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("created_by", {}, "procurementPoList"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "created_by",
							labelName$: this.translocoService.selectTranslate("created_by", {}, "procurementPoList"),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
							isSeacrchAble: true,
							dataObs$: (pageConfig: any, search: string) => {
								return EMPTY;
							}
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
