import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { StockTypeEnum } from '@shared/enums/inventory-master.enum';
import { PRStatusEnum } from '@shared/enums/inventory.enum';
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { InventoryPurchaseRequestWrapperService } from '@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service';
import { SelectComponent } from '@ui/controls/select/select.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { finalize, forkJoin } from 'rxjs';

@Component({
  selector: 'app-purchase-request',
  templateUrl: './purchase-request.component.html',
  styleUrl: './purchase-request.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }]
})
export class PurchaseRequestComponent extends BaseComponent implements OnInit {
  
	@ViewChild("stockList") stockListDropDown: SelectComponent;
  public departmentUuid: string = getCurrentDepartment();
  public stationUuid: string = getCurrentNursingStation();
	public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public stockSelected: boolean = false;
	public isTabCountLoading = false;
  public prStatusOptions : Array<AutoCompleteOption<any>>;
  public pendingStatusIds : number[] = [];
  public completedStatusIds : number[] = [];


  constructor(
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    protected router: Router,
		private headerStockStateService: InventoryHeaderStockStateService,
    private sharedWrapperService: SharedWrapperService,
    private inventoryPurchaseRequestWrapperService: InventoryPurchaseRequestWrapperService,
		private utilityService: UtilityService,
  ){
    super()
  }

  ngOnInit(): void {
		this.getEnumData();
    this.headerStockStateService._tabItemCountRefresh$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.tabItemCount();
			}
		});  
	}


  public listingTabList: Array<{ tabName: string; icon: string; path: string, count: number }> = [
		{
			tabName: "pending",
			icon: "timer",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/pending`,
      count: 0
		},
		{
			tabName: "complete",
			icon: "check-light",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/complete`,
      count: 0
		}
	];

  public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/pending`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/complete`,
	];

  private tabItemCount() {
    if(!this.stockSelected) return;

		this.isTabCountLoading = true;
		forkJoin([
			this.inventoryPurchaseRequestWrapperService.getAllPurchaseRequest({pr_status :  this.pendingStatusIds, stock_detail : this.selectedStockInfo?.id}),
			this.inventoryPurchaseRequestWrapperService.getAllPurchaseRequest({pr_status : this.completedStatusIds, stock_detail : this.selectedStockInfo?.id})
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTabCountLoading = false))
			)
			.subscribe({
				next: ([pendingResp, completedResp]) => {
					this.listingTabList[0].count = pendingResp?.total_elements ?? 0;
					this.listingTabList[1].count = completedResp?.total_elements ?? 0;
				}
			});
	}


  public stockOverviewListApi = (filters: ICommonFiltersV2 | any) => {
    if(isNullOrUndefined(filters.is_active)){
      filters.is_active = 1;
    }
    filters.department_uuid = [this.departmentUuid];
    filters.station_uuid = [this.stationUuid];
    filters.stock_type_id = this.stockOverviewFilter?.stock_type_id ?? [];
    filters.purchase_request = 1;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

  public getEnumData() {

    forkJoin([
			this.sharedWrapperService.getEnumType({enum_type: EnumTypesApiEnum.STOCK_TYPE}),
			this.sharedWrapperService.getEnumType({enum_type: EnumTypesApiEnum.PR_STATUS}),
		]).pipe(this.pickFirstOrUntil())
    .subscribe({
      next: ([stockTypeRes, prStatusRes]) => {
        this.stockOverviewFilter.stock_type_id = stockTypeRes
						.filter(_x => _x.value === StockTypeEnum.MAIN || _x.value === StockTypeEnum.SUB)
						.map(_y => _y.id);
					this.stockListDropDown?.loadDataFromServerV2();
          this.prStatusOptions = prStatusRes ?? [];
          this.pendingStatusIds = this.prStatusOptions?.filter(item => item?.value === PRStatusEnum.PR_CREATED || item?.value === PRStatusEnum.PR_SENT)?.map(_x => _x?.id);
          this.completedStatusIds = this.prStatusOptions?.filter(item => item?.value === PRStatusEnum.PO_GENERATE || item?.value === PRStatusEnum.CANCELLED)?.map(_x => _x?.id);
          this.tabItemCount();
      }
    })
	}

  public stockOverviewFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "stock_id,stock_name",
		is_active: 1
	};

  public onStockSelectedChanges(data?: AutoCompleteOption<InventoryMasterStockOverviewViewModel>): void {
		if (data?.data) {
			this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
			this.stockSelected = true;
      this.tabItemCount();
		}
	}

  public get stockDisableStatus(): boolean {
		return ["create", "edit", "view", "receive"].some(x => this.router.url.includes(x)) && this.stockSelected;
	}
}
