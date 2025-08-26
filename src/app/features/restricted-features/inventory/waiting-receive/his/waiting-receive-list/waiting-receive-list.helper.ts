import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { FullfillmentStatusEnum, InventoryPRListTypeEnum, WatingReceiveFullfillmentStatusEnum } from "@shared/enums/inventory.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EMPTY, finalize, map, Observable, of } from "rxjs";

@Injectable()
export class WaitingReceiveListHelper {
  public fullfillmentStatusEnum = WatingReceiveFullfillmentStatusEnum;
	public listingTypeEnum = InventoryPRListTypeEnum;
	public listingType: string;
  public requestToFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		stock_type_id: []
	};
  constructor(
		private translocoService: TranslocoService,
    private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    private sharedWrapperService: SharedWrapperService,
		private _cdr: ChangeDetectorRef
	) {}

	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryWaitingReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryWaitingReceive"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "dispatchDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
                {
                  id: "exactDate",
                  displayValue$: this.translocoService.selectTranslate("exact_date", {}, "inventoryWaitingReceive"),
                  data: {
                    label$: this.translocoService.selectTranslate("exact_date", {}, "inventoryWaitingReceive"),
                    type: "date",
                    placeholder$: this.translocoService.selectTranslate("exact_date", {}, "inventoryWaitingReceive")
                  }
                },
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "inventoryWaitingReceive"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "inventoryWaitingReceive"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryWaitingReceive"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryWaitingReceive")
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

	public requestStockFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("dispatch_from", {}, "inventoryWaitingReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("dispatch_from", {}, "inventoryWaitingReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "dispatched_from",
							labelName$: this.translocoService.selectTranslate("dispatch_from", {}, "inventoryWaitingReceive"),
							isAsyncData: true,
							multiple: false,
							isSearchable: true,
							isApiBased: true,
							isV2Apis: true,
							isDependent: false,
							pageConfigV2: this.requestToFilter,
							apiCallV2$: (pageConfig: IInventoryMasterStockOverviewFilters) => {
								pageConfig.stock_type_id = this.requestToFilter.stock_type_id;
								return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(pageConfig);
							}
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public manualDispatchFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryWaitingReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryWaitingReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
              id: "dispatch_type",
							labelName$: this.translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryWaitingReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TO_STOCK_TYPE
								});
							}            
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
  
	public fulfillmentStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("fulfilment_status", {}, "inventoryWaitingReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("fulfilment_status", {}, "inventoryWaitingReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "fulfillment_status",
							labelName$: this.translocoService.selectTranslate("fulfilment_status", {}, "inventoryWaitingReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService
									.getEnumTypeComboFilter({
										enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_STATUS
									})
									.pipe(map(_x => _x.filter(_y => this.getFulfillmentStatusByTab(_y))));
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public priorityFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("priority", {}, "inventoryWaitingReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("priority", {}, "inventoryWaitingReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "priority",
							labelName$: this.translocoService.selectTranslate("priority", {}, "inventoryWaitingReceive"),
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

  private getFulfillmentStatusByTab(val: AutoCompleteOption<any>) {		
			return (       
				val.label === this.fullfillmentStatusEnum.PARTIAL_RECEIVED ||
				val.label === this.fullfillmentStatusEnum.RECEIVED ||
        val.label === this.fullfillmentStatusEnum.REJECTED     
			);	
	}
}
