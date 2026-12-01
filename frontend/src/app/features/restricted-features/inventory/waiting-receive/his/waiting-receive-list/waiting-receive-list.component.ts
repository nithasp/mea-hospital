import { Component, OnInit, TemplateRef, ViewChild  } from '@angular/core';
import { InventoryMasterSupplierManagementVendorViewModel } from '@shared/models/view/inventory-master-supplier-management-vendor.view';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { PageEvent } from '@angular/material/paginator';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { WaitingReceiveListHelper } from './waiting-receive-list.helper';
import { FilterEnum } from '@shared/enums/filter.enum';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { FullfillmentStatusEnum, InventoryPRListTypeEnum, WatingReceiveFullfillmentStatusEnum } from '@shared/enums/inventory.enum';
import { InventoryWaitingReceiveHttpServices } from '@shared/services/local-services/http/inventory-waiting-receive-http.service';
import { InventoryWaitingReceiveWrapperServices } from '@shared/services/local-services/wrapper/inventory-waiting-receive.wrapper.service';
import { InventoryWaitingReceiveListModel } from '@shared/models/view/inventory-waiting-receive.view';
import { Subject, finalize, takeUntil } from 'rxjs';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IInventoryWaitingReceiveFilters } from '@shared/models/interfaces/filters/IInventoryWaitingReceiveFilters';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { EnumV2ViewModel } from '@shared/models/view/enum-v2.view';
import { formatLocalDateTime, removeEmptyOrNullFromObject } from '@shared/functions';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { InventoryPriorityEnum } from '@shared/enums/inventory.enum';
@Component({
  selector: 'app-waiting-receive-list',
  templateUrl: './waiting-receive-list.component.html',
  styleUrl: './waiting-receive-list.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryWaitingReceive" },WaitingReceiveListHelper]
})
export class WaitingReceiveListComponent extends BaseComponent implements OnInit {
  @ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("dispatch_no") dispatchNoTemplate!: TemplateRef<any>;
  @ViewChild("fulfilment_status") fulfilmentStatusTemplate!: TemplateRef<any>;
  @ViewChild("action") actionTemplate!: TemplateRef<any>;
  @ViewChild("pendingListTemplate") pendingListTemplate: TemplateRef<any>;	
  @ViewChild("completedListTemplate") completedListTemplate: TemplateRef<any>;

  public pendingColumns: any = [];
  public completedColumns: any = [];
	public totalItems: number = 0;
  public pageConfig: IInventoryWaitingReceiveFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  public isLoading : boolean = false;
  public isEnumDataLoading : boolean = false;
	public tabs:any;
  public waitingItemList:Array<InventoryWaitingReceiveListModel> = [];
  public filterConfig: Array<IFilterConfig> = [];
  public selectedTab: number | string = 0;
  public filtersComboList: IFiltersComboConfig[] = [];
  public watingReceiveFullfillmentStatusEnum = WatingReceiveFullfillmentStatusEnum
  public fulfillmentStatusIdsByTab: { pendingIds: number[]; completedIds: number[] } = { pendingIds: [], completedIds: [] };
	public mdStatusEnumOptions: Array<AutoCompleteOption<EnumV2ViewModel>> = [];
  public statusColor: Map<WatingReceiveFullfillmentStatusEnum, StatusEnum> = new Map<WatingReceiveFullfillmentStatusEnum, StatusEnum>([
		[WatingReceiveFullfillmentStatusEnum.RECEIVED, StatusEnum.success],
		[WatingReceiveFullfillmentStatusEnum.PARTIAL_RECEIVED, StatusEnum.purple],
		[WatingReceiveFullfillmentStatusEnum.REJECTED, StatusEnum.error],
	]);
  public statusEnum = StatusEnum;
  public isFilterEmpty: boolean = true;
  public resetBtnFilter = { value: false };
  public stockName: string;
	public stockSelected: InventoryMasterStockOverviewViewModel;
  private _triggerSearch$: Subject<void> = new Subject();
  public isEnumDataLoaded: boolean = false;
  public inventoryPriorityEnum = InventoryPriorityEnum;
  constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
    private router: Router,
    private waitingReceiveListHelper: WaitingReceiveListHelper,
    private inventoryWaitingReceiveWrapperServices: InventoryWaitingReceiveWrapperServices,
    private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
    private headerStockStateService: InventoryHeaderStockStateService,
  ){
    super()
    this.setFilterConfigSearch();
  }

  ngOnInit(): void {
    this.getEnumData();
    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
      if (!res?.id) return;
			this.stockSelected = res ?? ({} as any);
			this.pageConfig.stock_detail = this.stockSelected?.id;    
      this.loadWaitingReceiveItemList();
		}); 
    if(this.pageConfig.stock_detail){
      this.loadWaitingReceiveItemList();
    }
  }  
  public getEnumData() {
		this.isEnumDataLoading = true;

		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_STATUS })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumDataLoading = false))
			)
			.subscribe({
				next: mdStatusResp => {
					this.mdStatusEnumOptions = mdStatusResp ?? [];
					this.fulfillmentStatusIdsByTab.pendingIds = this.mdStatusEnumOptions
						.filter(_x => _x.value === this.watingReceiveFullfillmentStatusEnum.PENDING)
						.map(_y => _y.id);					
					this.fulfillmentStatusIdsByTab.completedIds = this.mdStatusEnumOptions
						.filter(
							_x =>
								_x.value === this.watingReceiveFullfillmentStatusEnum.RECEIVED ||
								_x.value === this.watingReceiveFullfillmentStatusEnum.PARTIAL_RECEIVED ||
								_x.value === this.watingReceiveFullfillmentStatusEnum.REJECTED
						)
						.map(_y => _y.id);
          if(this.selectedTab === 0){
            this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.pendingIds;
          }else{
            this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.completedIds;
          }   
          this.isEnumDataLoaded = true;        
				}
			});
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
      this.setPendingTableConfig();
      this.setCompletedTableConfig();
			//this.setBreadcrumbV2();
      this.setComboFilterConfig();
      this.tabs = [
				{
					id: "pending",
					label$: this.translocoService.selectTranslate("pending", {}, "inventoryWaitingReceive"),
          contentTemplate: this.pendingListTemplate
				},
				{
					id: "complete",
					label$: this.translocoService.selectTranslate("complete", {}, "inventoryWaitingReceive"),
          contentTemplate: this.completedListTemplate
				}
			];
		}, TABLE_LOAD_DELAY);
	}
  public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
    if(this.stockSelected?.id){
      this.pageConfig.stock_detail = this.stockSelected?.id;  
    }
    if(this.selectedTab === 0){
      this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.pendingIds;
    }else{
      this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.completedIds;
    }
    if(this.pageConfig.stock_detail){
      this.loadWaitingReceiveItemList();
    }
  }

  public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
    this.formatFilterParams(filterData);
    if(this.pageConfig.stock_detail){
      this.loadWaitingReceiveItemList();
    }
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
    if(this.pageConfig.stock_detail){
		  this.loadWaitingReceiveItemList();
    }
	}

	private formatComboFilterParams(filtersData: any) {
    if (filtersData.dispatchDate?.selectedItemId == "exactDate") {
			this.pageConfig.dispatch_date = {
				type: "exact",
				date: filtersData.dispatchDate?.selectedDate
					? formatLocalDateTime(filtersData.dispatchDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.dispatchDate?.selectedItemId == "dateRange") {
			this.pageConfig.dispatch_date = {
				type: "range",
				date_from: filtersData.dispatchDate?.selectedDateRange
					? formatLocalDateTime(filtersData.dispatchDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.dispatchDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.dispatchDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.dispatch_date;
		}

		if (filtersData.fulfillment_status?.length) {
			const checkedIds = filtersData.fulfillment_status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.fulfillment_status = checkedIds;
			if (checkedIds.length) {		
				this.pageConfig.fulfillment_status = checkedIds;
			} else {
        if(this.selectedTab === 0){
          this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.pendingIds;
        }else{
          this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.completedIds;
        }
			}
		}	
		if (filtersData.dispatch_type?.length) {
			const checkedIds = filtersData.dispatch_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.dispatch_type = checkedIds;
		}else{
			delete this.pageConfig.dispatch_type;
		}	

		if (filtersData.priority?.length) {
			const checkedIds = filtersData.priority.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.priority = checkedIds;
		}else{
      delete this.pageConfig.priority;
    }

		if (filtersData.dispatched_from) {
			if (!Array.isArray(filtersData.dispatched_from)) {
				const slectedIdArr = [filtersData.dispatched_from];
				this.pageConfig.dispatched_from = slectedIdArr;
			} else {
				this.pageConfig.dispatched_from = [filtersData.dispatched_from]
			}
		}else{
      delete this.pageConfig.dispatched_from;
    }
		removeEmptyOrNullFromObject(this.pageConfig);
	}

  public setPendingTableConfig(): void {
		this.pendingColumns = [
      {
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryWaitingReceive"),
				fieldId: "id",
				valueFieldPath: ["id"],
        width: "20px",
				minWidth: "8px",
        cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_no", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["dispatch_no"],
				fieldId: "dispatch_no",
        width: "220px",
        cellTemplate: this.dispatchNoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["created_at"],
				fieldId: "dispatch_date",				
        width: "220px",
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_from", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["from_stock_detail"],
				fieldId: "dispatch_from",
        width: "400px",			
			},
      {
				columnLabel: this.translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["manual_dispatch_category"],
				fieldId: "manual_dispatch_type",
        width: "400px",
			},    
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryWaitingReceive"),
				valueFieldPath: ['action'],
				fieldId: "action",
        width:"80px"
			}
		];
  }
  public setCompletedTableConfig(): void {
		this.completedColumns = [
      {
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryWaitingReceive"),
        fieldId: "id",
				valueFieldPath: ["id"],
        width: "20px",
				minWidth: "8px",
        cellTemplate: this.idTemplate        
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_no", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["dispatch_no"],
				fieldId: "dispatch_no",
        width: "200px",
        cellTemplate: this.dispatchNoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["created_at"],
				fieldId: "dispatch_date",				
        width: "200px",
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_from", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["from_stock_detail"],
				fieldId: "dispatch_from",
        width: "400px",			
			},
      {
				columnLabel: this.translocoService.selectTranslate("manual_dispatch_type", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["manual_dispatch_category"],
				fieldId: "manual_dispatch_type",
        width: "400px",
			},
      {
				columnLabel: this.translocoService.selectTranslate("fulfilment_status", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["fulfillment_status"],
				fieldId: "fulfilment_status",
        width: "200px",  
        cellTemplate: this.fulfilmentStatusTemplate       
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryWaitingReceive"),
				valueFieldPath: ['action'],
				fieldId: "action",
        width:"80px"
			}
		];
  }

  public setFilterConfigSearch(): void {
		this.filterConfig = [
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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "inventoryWaitingReceive"),
							value: "item_id"
						},
            {
							id: "item_name",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "inventoryWaitingReceive"),
							value: "item_name"
						},
            {
							id: "dispatch_no",
							displayValue$: this.translocoService.selectTranslate("dispatch_no", {}, "inventoryWaitingReceive"),
							value: "dispatch_no"
						},
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

  public setComboFilterConfig() {
    if(this.selectedTab === 0){
      this.filtersComboList = [
        this.waitingReceiveListHelper.dateFilter, 
        this.waitingReceiveListHelper.requestStockFilter,
        this.waitingReceiveListHelper.manualDispatchFilter,
        this.waitingReceiveListHelper.priorityFilter    
      ];
    }else{
      this.filtersComboList = [
        this.waitingReceiveListHelper.dateFilter, 
        this.waitingReceiveListHelper.requestStockFilter,
        this.waitingReceiveListHelper.manualDispatchFilter,
        this.waitingReceiveListHelper.priorityFilter,
        this.waitingReceiveListHelper.fulfillmentStatusFilter
      ];
    }
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
    this.loadWaitingReceiveItemList();
	}

  public onTabChange(selectedTab: string | number) {
   this.selectedTab = selectedTab;   
   if(this.selectedTab === 0){
    this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.pendingIds;
   }else{
    this.pageConfig.fulfillment_status = this.fulfillmentStatusIdsByTab?.completedIds;
   }		
   this.setComboFilterConfig();
   if(this.pageConfig.stock_detail){
    this.loadWaitingReceiveItemList();
   }
  }

  public routeToPendingView(row:any) {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his/view/${row?.id}`]);
	}
  public routeToCompletedView(row:any) {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his/view/${row?.id}`]);
	}
  
  public routeToReceiveDetails(row:any){  
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his/receive/${row?.id}`]);
  }

  public routeToReject(row:any){   
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}/his/receive/${row?.id}`]);
  }

  public loadWaitingReceiveItemList() {
		this.isLoading = true;    
		this.inventoryWaitingReceiveWrapperServices.getWaitingReceiveList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.waitingItemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
