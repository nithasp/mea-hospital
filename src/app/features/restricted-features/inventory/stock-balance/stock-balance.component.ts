import { Component, OnInit, ViewChild, AfterViewInit } from "@angular/core";
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { SelectComponent } from "@ui/controls/select/select.component";
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from "@shared/functions";
import { finalize, take, filter} from "rxjs";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { PrepackStickerComponent } from "./shared/prepack-sticker/prepack-sticker.component";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";

@Component({
	selector: "app-stock-balance",
	templateUrl: "./stock-balance.component.html",
	styleUrl: "./stock-balance.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class StockBalanceComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("stockList") stockListDropDown: SelectComponent;
  public stockSelected: boolean = false;
  public inventoryType: string = '';
  public departmentUuid: string = getCurrentDepartment();
  public stationUuid: string = getCurrentNursingStation();

	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "medicine",
			icon: "medicine",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/medicine`
		},
		{
			tabName: "supply",
			icon: "supply",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/supply`
		},
		{
			tabName: "equipment_asset",
			icon: "surgery",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/equipment-asset`
		},
		{
			tabName: "service",
			icon: "service-catalog",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/service`
		},
		{
			tabName: "consumable",
			icon: "nutrition-meal",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/consumable`
		}
	];

	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/medicine`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/supply`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/equipment-asset`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/service`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/consumable`
	];

	public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public stockOverviewFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: 15,
		search_in: "stock_id,stock_name",
		is_active: 1
	};

	constructor(
		protected router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private headerStockStateService: InventoryHeaderStockStateService,
    private matDialog: MatDialog
	) {
		super();
    this.router.events
			.pipe(
				filter((event: any) => {
					return event instanceof NavigationEnd;
				}),
				this.pickUntil()
			)
			.subscribe(res => {
				this.getCurrentChildFromUrl(res.url);
			});
	}

  ngOnInit(): void {
		this.activatedRoute.queryParams.pipe(
      this.pickFirstOrUntil()
     ).subscribe(params => {
			if (params["openDialog"] === "true") {
				this.openPrepackStickerModal({});
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { openDialog: null },
					queryParamsHandling: "merge"
				});
			}
		});
  }

  ngAfterViewInit(): void {
    this.getCurrentChildFromUrl(this.router.url);
  }

	public stockOverviewListApi = (filters: IInventoryMasterStockOverviewFilters) => {
    if(isNullOrUndefined(filters.is_active)){
      filters.is_active = 1;
    }
    filters.department_uuid = [this.departmentUuid];
    filters.station_uuid = [this.stationUuid];
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public onStockSelectedChanges(data?: AutoCompleteOption<InventoryMasterStockOverviewViewModel>): void {
		if (data?.data) {
			this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
      this.stockSelected = true;
		}
	}

  public openPrepackStickerModal(row: any){   
    this.matDialog
    .open(PrepackStickerComponent, {
      autoFocus: false,
      width: MODAL_WIDTH_SM,
      data: {  
        "stockId": this.selectedStockInfo?.id,
        "inventoryType":this.inventoryType
      }
    })
    .afterClosed()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
      next: (response: boolean) => {
        if (response) {        
       
        }
      }
    });
  }

	public get stockDisableStatus(): boolean {
		return ["create", "edit", "view"].some(x => this.router.url.includes(x)) && this.stockSelected;
	}

  public getCurrentChildFromUrl(url: string) {
    this.inventoryType = url.split('/')[3];  
  }

}
