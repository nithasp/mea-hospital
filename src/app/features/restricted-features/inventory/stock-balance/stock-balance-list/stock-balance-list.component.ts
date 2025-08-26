import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ErrorHandlerEnum } from '@shared/enums/error-handler.enum';
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData } from '@shared/models/interfaces/computed/IFilter';
import { catchError, filter, finalize, Observable, of, startWith, Subject, switchMap, tap, timer } from 'rxjs';
import { StockBalanceListHelper } from "./stock-balance-list.helper"
import { FormControl } from '@angular/forms';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { ActivatedRoute, Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { InventoryStockBalanceViewModel, StockBalanceBatchNoViewModel } from '@shared/models/view/inventory-stock-balance.view';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { StockTypeEnum } from '@shared/enums/inventory-master.enum';
import saveAs from 'file-saver';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { IChipSet } from '@ui/chips/chips.interfaces';

@Component({
	selector: "app-stock-balance-list",
	templateUrl: "./stock-balance-list.component.html",
	styleUrl: "./stock-balance-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }, StockBalanceListHelper]
})
export class StockBalanceListComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild("batchNumberTemplate") batchNumberTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("minMaxTemplate") minMaxTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("reorderTemplate") reorderTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("activeStatusTemplate") activeStatusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("actionTemplate") viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>;

  
	constructor(
    private _stockBalanceListHelper: StockBalanceListHelper,
    private _route: ActivatedRoute,
    private _router: Router,
    private _translocoService: TranslocoService,
    private breadcrumbV2: BreadcrumbV2Helper,
		private headerStockStateService: InventoryHeaderStockStateService,
		private stockBalanceWrapperServices: InventoryStockBalanceWrapperServices,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
  ) {
		super();
    this._setFilterConfigSearch();
	}

	public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public filterConfigSearch: Array<IFilterConfig> = [];
	public _triggerSearch$: Subject<void> = new Subject();
	public showActiveItemsControl: FormControl<boolean | null> = new FormControl(false);
	public resetBtnFilter = { value: false };
  public tabName: string;
  public tabSentence: Observable<string>;
  public filtersComboList$: Observable<Array<IFiltersComboConfig>> = timer(0).pipe(
		switchMap(() => this._stockBalanceListHelper.getComboFilter())
	);
  public columns: any[] = [];
  public modifiedColumns: any[] = [];
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
  public stockDetail : InventoryMasterStockOverviewViewModel;
  public stockBalanceItemList: InventoryStockBalanceViewModel[] = [];
  public totalItems: number;
  public allInventoryTypes: Array<AutoCompleteOption<any>>;
  public inventoryTypeId: number;
  public isEnumDataLoaded: boolean = false;
  public stockOverviewLoaded: boolean = false;
  public isDataExporting : boolean = false;
  public selectedRows : InventoryStockBalanceViewModel[] = [];
  public stockTypeEnumData = StockTypeEnum
  public stockTypeName: string;

  public tabInfo = [
    { id: "Medicine", title: this._translocoService.selectTranslate('medicine_stock_list', {}, 'inventoryStockBalance')},
		{ id: "Supply", title: this._translocoService.selectTranslate('supply_stock_list', {}, 'inventoryStockBalance')},
		{ id: "Equipment & Asset", title: this._translocoService.selectTranslate('equipment_assest_stock_list', {}, 'inventoryStockBalance')},
		{ id: "Service", title: this._translocoService.selectTranslate('service_stock_list', {}, 'inventoryStockBalance')},
		{ id: "Consumable", title: this._translocoService.selectTranslate('consumable_stock_list', {}, 'inventoryStockBalance')}

	];

	public readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.INVENTORY_STOCK_BALANCE_ITEM_LIST);

	public onPageReload(): void {
		this._triggerSearch$.next();
	}

  ngOnInit(): void {
    this.setRouteData();
    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
      if(res){
        this.stockDetail = res;
        this.stockTypeName = res?.stock_type?.name;
        this.selectedRows = [];
        this._pageConfig.stock_overview = this.stockDetail?.id;
        this.setTableConfig();
        this.stockOverviewLoaded = true;
        this._triggerSearch$.next();
      }

    })
    this.getEnumData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
			this.setTableConfig();
      this.loadList();
		}, TABLE_LOAD_DELAY);
  }

	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	public _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	public pageFilterReset(event: any): void {
    this.showActiveItemsControl.setValue(null);
		this._pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
      stock_overview: this.stockDetail?.id,
      inventory_type: this.inventoryTypeId
		};
	}

  public handleComboFilters(filtersData: any){
    this._pageConfig.abc = filtersData.checkboxSearch
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
    
    this._pageConfig.ved = filtersData.checkboxSearch1
    ?.filter((element: { checked: boolean }) => element.checked === true)
    .map((element: { value: any }) => element.value);

    this._pageConfig.item_status = filtersData.itemStatus ?? undefined;

    this._pageConfig.abc = this._pageConfig.abc?.length
			? this._pageConfig.abc
			: undefined;

    this._pageConfig.ved = this._pageConfig.ved?.length
    ? this._pageConfig.ved
    : undefined;

    this._pageConfig.page_no = 1;
    
		this._triggerSearch$.next();
    
  }

  public editStockBalance(id: number){
    this._router.navigate([`edit/${id}`], {
      relativeTo: this._route
    })
  }

  public viewStockBalance(id: number) {
    this._router.navigate([`view/${id}`], {
      relativeTo: this._route
    })
  }

  public getEnumData(){
    this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE})
    .pipe(
			this.pickFirstOrUntil(),
		  ).subscribe({
        next: res => {
          this.inventoryTypeId = res.filter(item => item.value === this.tabName)[0].id;
          this._pageConfig.inventory_type = this.inventoryTypeId;
          this.isEnumDataLoaded = true;
          this._triggerSearch$.next();
        }
      })
  }

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

  private setTableConfig(): void {
		this.columns = this._stockBalanceListHelper.getTableColumnHeaders(
			this.batchNumberTemplate,
			this.minMaxTemplate,
			this.reorderTemplate,
      this.viewActionTemplate,
			this.activeStatusTemplate,
		);

    if(this.stockDetail?.stock_type?.name !== StockTypeEnum.MAIN){
      this.modifiedColumns = this.columns.filter(item => item.fieldId !== 'institutionRemaining' && item.fieldId !== 'cost' && item.fieldId !== 'totalAmount' );
    }else{
      this.modifiedColumns = this.columns.filter(item => item.fieldId !== 'outstandingTr');
    }


	}

  public formatBatchChipSet(values: StockBalanceBatchNoViewModel[]) {
		return values?.map((ele: StockBalanceBatchNoViewModel) => {
			return { id: ele.batch_no, value: ele?.batch_no, status: ele?.is_alert ? "error": "accent" };
		}) as IChipSet[];
	}

  public onExcelExport() {
    this.isDataExporting = true;

    const pageConfig : any = {
      "inventory_type": this.inventoryTypeId,
      "stock_overview": this.stockDetail?.id,
    }

    if(this.showActiveItemsControl.value){
      pageConfig.is_active = 1;
    }else {
      delete pageConfig.is_active;
    }

		this.stockBalanceWrapperServices.exportXLSX(pageConfig)
			.pipe(
        this.pickFirstOrUntil(),
        finalize(() => this.isDataExporting = false)
      )
			.subscribe({
				next: response => {
					saveAs(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  public setRouteData(){
    this.tabName = this._route.snapshot.data['listingType'];
    this.tabSentence = this.tabInfo.filter(tab => tab.id === this.tabName)[0].title;
  }

	public showActiveItemToggle() {
    if (this.showActiveItemsControl.value) {
			this._pageConfig.is_active = 1;
		} else {
			delete this._pageConfig.is_active;
		}
    this._pageConfig.page_no = 1;

    this._triggerSearch$.next();
  }

	public onAdd() {
    this._router.navigate([`create`], {
			relativeTo: this._route
		});
  }

	public _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._stockBalanceListHelper.getFilterConfigSearch();
	}

  public getAllRowsSelected(data: any){
    this.selectedRows = data;

  }


  loadList() {

    this._triggerSearch$
        .pipe(
            this.pickUntil(),
            startWith(true),
            tap(() => {
                this.isLoading = true;
            }),
            switchMap(() => {
              const dataObservable = !this.isEnumDataLoaded || !this.stockOverviewLoaded
                ? of({ content: [], total_elements: 0 })
                : this.stockBalanceWrapperServices.getStockBalanceList(this._pageConfig).pipe(
                    this.pickFirstOrUntil(),
                    catchError(err => {
                        if (err.error?.data) {
                            this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
                        } else {
                            console.log(err);
                        }
                        return of({
                            content: [],
                            total_elements: 0
                        });
                    })
                );

            return dataObservable.pipe(
                finalize(() => {
                    this.isLoading = false;
                    this.cdr.markForCheck();
                })
            );

          })
            
        )
        .subscribe({
            next: response => {
                if (response) {
                    this.stockBalanceItemList = response.content ?? [];
                    this.totalItems = response.total_elements ?? 0;
                }
            }
        });
    
		
	}


  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("stock_balance", {}, "inventoryStockBalance"),
			items: [
				{
					label: this._translocoService.selectTranslate("inventory", {}, "inventoryStockBalance"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this._translocoService.selectTranslate("stock_balance", {}, "inventoryStockBalance"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}`
				},
			]
		});
	}
}
