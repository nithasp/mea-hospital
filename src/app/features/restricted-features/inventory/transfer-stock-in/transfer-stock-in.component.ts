import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";

import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { SelectComponent } from "@ui/controls/select/select.component";
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from "@shared/functions";

import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { StockTypeEnum } from "@shared/enums/inventory-master.enum";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { finalize } from "rxjs";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";

@Component({
	selector: "app-transfer-stock-in",
	templateUrl: "./transfer-stock-in.component.html",
	styleUrl: "./transfer-stock-in.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInComponent extends BaseComponent implements OnInit {
	@ViewChild("stockList") stockListDropDown: SelectComponent;
	public stockSelected: boolean = false;

	public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public stockOverviewFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		department_uuid: [getCurrentDepartment()],
		station_uuid: [getCurrentNursingStation()],
		stock_type_id: []
	};
  public pageConfig: IInventoryTransferStockFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    stock_overview: null,
	};

	public listingTabList: Array<{ tabName: string; icon: string; path: string; count: number }> = [
		{
			tabName: "ongoing",
			icon: "stop-watch",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/ongoing`,
			count: 0
		},
		{
			tabName: "complete",
			icon: "check-light",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/complete`,
			count: 0
		}
	];

	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/ongoing`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/complete`
	];
	public isTabCountLoading = false;

	constructor(
		protected router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private headerStockStateService: InventoryHeaderStockStateService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private transferStockInWrapperServices: InventoryTransferStockInWrapperServices,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumStockTypeData();


		this.headerStockStateService._tabItemCountRefresh$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.tabItemCount();
			}
		});
	}

  override ngOnDestroy(): void {
    super.ngOnDestroy();
		this.headerStockStateService.setSelectedStockInfo(null);
	}

	public stockOverviewListApi = (filters: IInventoryMasterStockOverviewFilters) => {
    filters.department_uuid = this.stockOverviewFilter.department_uuid;
    filters.station_uuid = this.stockOverviewFilter.station_uuid;
		filters.stock_type_id = this.stockOverviewFilter.stock_type_id;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public getEnumStockTypeData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.STOCK_TYPE
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.stockOverviewFilter.stock_type_id = response
						.filter(_x => _x.value === StockTypeEnum.CONSUME || _x.value === StockTypeEnum.SUB)
						.map(_y => _y.id);
					this.stockListDropDown?.loadDataFromServerV2();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onStockSelectedChanges(data?: AutoCompleteOption<InventoryMasterStockOverviewViewModel>): void {
		if (data?.data) {
			this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
			this.stockSelected = true;
      this.pageConfig.stock_overview = this.selectedStockInfo.id;
      this.tabItemCount();
		}
	}

	public get stockDisableStatus(): boolean {
		return ["create", "edit", "view", "receive"].some(x => this.router.url.includes(x)) && this.stockSelected;
	}

	private tabItemCount() {
		this.isTabCountLoading = true;
		this.transferStockInWrapperServices
			.getTransferStockInList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTabCountLoading = false))
			)
			.subscribe({
				next: (resp: any) => {
					this.listingTabList[0].count = resp.on_going_count;
					this.listingTabList[1].count = resp.completed_count;
				}
			});
	}
}
