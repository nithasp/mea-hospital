import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IInnerSideMenuList } from '@shared/models/interfaces/base/IInnerSideMenuList';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { IInventoryWaitingReceiveFilters } from '@shared/models/interfaces/filters/IInventoryWaitingReceiveFilters';
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { IInventoryMasterStockOverviewFilters } from '@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { StockTypeEnum } from '@shared/enums/inventory-master.enum';
import { SelectComponent } from '@ui/controls/select/select.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';

@Component({
  selector: 'app-his-layout',
  templateUrl: './his-layout.component.html',
  styleUrl: './his-layout.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryWaitingReceive" }]
})
export class HisLayoutComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("stockList") stockListDropDown: SelectComponent;
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "HIS",
			icon: "hospital",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his`
		},
		{
			tabName: "ERP",
			icon: "inventory",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/erp`
		}
	];

	public toggleListUrl = [
    `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/erp`,
	];
  public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public stockSelected: boolean = false;

  public stockOverviewFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		department_uuid: [getCurrentDepartment()],
		station_uuid: [getCurrentNursingStation()],
    stock_type_id: []
	};

  constructor(
		private translocoService: TranslocoService,
		public router: Router,
		private breadcrumbV2: BreadcrumbV2Helper,
    private utilityService: UtilityService,
    private headerStockStateService: InventoryHeaderStockStateService,
    private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    private sharedWrapperService: SharedWrapperService
	) { super();}

  ngOnInit(): void {
    this.getEnumStockTypeData();
  }

  public getEnumStockTypeData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.STOCK_TYPE
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.stockOverviewFilter.stock_type_id = response
						.filter(_x =>_x.value === StockTypeEnum.SUB)
						.map(_y => _y.id);
					this.stockListDropDown?.loadDataFromServerV2();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

  public pageConfig: IInventoryWaitingReceiveFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    stock_detail: 0,
	};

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

  public onStockSelectedChanges(data?: AutoCompleteOption<InventoryMasterStockOverviewViewModel>): void {
    if (data?.data) {
     	this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
			this.stockSelected = true;
      this.pageConfig.stock_detail = this.selectedStockInfo.id;
		}
  }

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory", {}, "inventoryWaitingReceive"),
			items: [
        {
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryWaitingReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("waiting_receive", {}, "inventoryWaitingReceive"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his`
				}
			]
		});
	}
}
