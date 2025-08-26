import { Injectable } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { InventoryTransferListTypeEnum, StockTypeEnum } from "@shared/enums/inventory-master.enum";
import { FullfillmentStatusEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { getCurrentDateTime } from "@shared/functions";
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
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EMPTY, map, of, take } from "rxjs";

@Injectable()
export class TransferStockOutListHelper {
	public requestFromFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		stock_type_id: []
	};

	public trStatusEnum = TRStatusEnum;
  public fullfillmentStatusEnum = FullfillmentStatusEnum;
	public listingTypeEnum = InventoryTransferListTypeEnum;
	public listingType: string;

  
	constructor(
		private translocoService: TranslocoService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private activatedRoute: ActivatedRoute
	) {
		this.getEnumData();
		this.listingType = this.activatedRoute.snapshot.data["listingType"];

	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_TYPE })
			.pipe(take(1))
			.subscribe({
				next: stockTypes => {
					this.requestFromFilter.stock_type_id = stockTypes
						.filter(_x => _x.value === StockTypeEnum.MAIN || _x.value === StockTypeEnum.SUB)
						.map(_y => _y.id);
				}
			});
	}

	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("requested_date", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("requested_date", {}, "inventoryTransferStockOut"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "requested_date",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("current_date", {}, "inventoryTransferStockOut"),
									data: {
										label$: this.translocoService.selectTranslate("current_date", {}, "inventoryTransferStockOut"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("current_date", {}, "inventoryTransferStockOut")
									},
									defaultValue: getCurrentDateTime("YYYY-MM-DD")
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "inventoryTransferStockOut"),
									data: {
										label$: this.translocoService.selectTranslate("select_date_range", {}, "inventoryTransferStockOut"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryTransferStockOut"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryTransferStockOut")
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

	public requestedFromFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("requested_from", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("requested_from", {}, "inventoryTransferStockOut"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "requested_from",
							labelName$: this.translocoService.selectTranslate("requested_from", {}, "inventoryTransferStockOut"),
              isAsyncData: true,
							multiple: false,
							isSearchable: true,
							isApiBased: true,
							isV2Apis: true,
							isDependent: false,
							pageConfigV2: this.requestFromFilter,
							apiCallV2$: (pageConfig: IInventoryMasterStockOverviewFilters) => {
								return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(pageConfig);
							}
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public trStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("tr_status", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("tr_status", {}, "inventoryTransferStockOut"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "tr_status",
							labelName$: this.translocoService.selectTranslate("tr_status", {}, "inventoryTransferStockOut"),
              isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.STOCK_TRANSFER_REQUEST_STATUS
								})
                .pipe(map(_x => _x.filter(_y => this.getTrStatusByTab(_y))));
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public fulfillmentStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("fulfillment_status", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("fulfillment_status", {}, "inventoryTransferStockOut"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "fulfillment_status",
							labelName$: this.translocoService.selectTranslate("fulfillment_status", {}, "inventoryTransferStockOut"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.STOCK_TRANSFER_REQUEST_FULFILLMENT_STATUS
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
		filterName$: this.translocoService.selectTranslate("priority", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("priority", {}, "inventoryTransferStockOut"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "priority",
							labelName$: this.translocoService.selectTranslate("priority", {}, "inventoryTransferStockOut"),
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

	public trTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("tr_type", {}, "inventoryTransferStockOut"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("tr_type", {}, "inventoryTransferStockOut"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "tr-type",
							labelName$: this.translocoService.selectTranslate("tr_type", {}, "inventoryTransferStockOut"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: () => {
								// return this.sharedWrapperService.getEnumTypeComboFilter({
								//  enum_type: EnumTypesApiEnum.STOCK_TYPE
								// });
								return EMPTY;
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

  private getTrStatusByTab(val: AutoCompleteOption<any>) {
    if (this.listingType === this.listingTypeEnum.ONGOING) {
      return (
        val.label === this.trStatusEnum.TR_SENT ||
        val.label === this.trStatusEnum.PENDING_RECEIVE ||
        val.label === this.trStatusEnum.PARTIALLY_RECEIVE
      );
    } else {
      return (
        val.label === this.trStatusEnum.TR_REJECT ||
        val.label === this.trStatusEnum.RECEIVE_REJECT ||
        val.label === this.trStatusEnum.CANCELLED ||
        val.label === this.trStatusEnum.COMPLETE ||
        val.label === this.trStatusEnum.FORCE_COMPLETE
      );
    }
  }
 
  private getFulfillmentStatusByTab(val: AutoCompleteOption<any>) {
    if (this.listingType === this.listingTypeEnum.ONGOING) {
      return (
        val.label === this.fullfillmentStatusEnum.PENDING ||
        val.label === this.fullfillmentStatusEnum.PARTIALLY_DISPATCH ||
        val.label === this.fullfillmentStatusEnum.DISPATCH
      );
    } else {
      return (
        val.label === this.fullfillmentStatusEnum.PARTIALLY_DISPATCH ||
        val.label === this.fullfillmentStatusEnum.COMPLETE ||
        val.label === this.fullfillmentStatusEnum.REJECT ||
        val.label === this.fullfillmentStatusEnum.CANCELLED
      );
    }
  }
 
}
