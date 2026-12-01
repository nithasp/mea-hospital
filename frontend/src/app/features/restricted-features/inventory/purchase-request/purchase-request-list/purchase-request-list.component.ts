import { ChangeDetectorRef, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ErrorHandlerEnum } from '@shared/enums/error-handler.enum';
import { formatDate, getDefaultErrorHandlerConfig, parseDate, removeEmptyOrNullFromObject } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData } from '@shared/models/interfaces/computed/IFilter';
import { catchError, finalize, Observable, of, startWith, Subject, switchMap, tap, timer } from 'rxjs';
import { PurchaseRequestListHelper } from './purchase-request-list.helper';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { ActivatedRoute, Router } from '@angular/router';
import { InventoryPriorityEnum, InventoryPRListTypeEnum, PRStatusEnum } from '@shared/enums/inventory.enum';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { InventoryPurchaseRequestWrapperService } from '@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { PageEvent } from '@angular/material/paginator';
import { InventoryPurchaseRequestViewModel } from '@shared/models/view/inventory-purchase-request.view';

@Component({
	selector: "app-purchase-request-list",
	templateUrl: "./purchase-request-list.component.html",
	styleUrl: "./purchase-request-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }, PurchaseRequestListHelper]
})
export class PurchaseRequestListComponent extends BaseComponent implements OnInit {
	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private _purchaseRequestListHelper: PurchaseRequestListHelper,
    private inventoryPurchaseRequestWrapperService: InventoryPurchaseRequestWrapperService,
		private utilityService: UtilityService,
		private headerStockStateService: InventoryHeaderStockStateService,
    private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
		this._setFilterConfigSearch();
	}

	@ViewChild("prNoTemplate") prNoTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("inventoryTypeTemplate") inventoryTypeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("prStatusTemplate") prStatusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("prNoteTemplate") prNoteTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("actionTemplate") actionTemplate: TemplateRef<ElementRef<HTMLElement>>;

	public columns: any[] = [];
	public modifiedColumns: any[] = [];
	public statusEnum = StatusEnum;
	public readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.INVENTORY_PURCHASE_REQUEST_LIST);
	public _triggerSearch$: Subject<void> = new Subject();
	public filterConfigSearch: Array<IFilterConfig> = [];
	public filtersComboList$: Observable<Array<IFiltersComboConfig>> = timer(0).pipe(
		switchMap(() => this._purchaseRequestListHelper.getComboFilter())
	);
	public listingType: InventoryPRListTypeEnum;
	public purchaseRequestList: Array<InventoryPurchaseRequestViewModel> = [];
	public prStatusEnum = PRStatusEnum;
  public priority = InventoryPriorityEnum;
	public isLoading: boolean = false;
  public totalItems: number;
  public stockOverviewLoaded: boolean = false;
  public isEnumDataLoaded: boolean = false;
  public selectedStock : InventoryMasterStockOverviewViewModel;
  public prStatusOptions : Array<AutoCompleteOption<any>>;

	public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public statusColor: Map<PRStatusEnum, StatusEnum> = new Map<PRStatusEnum, StatusEnum>([
		[PRStatusEnum.PR_SENT, StatusEnum.yellow],
		[PRStatusEnum.PR_CREATED, StatusEnum.none],
		[PRStatusEnum.PO_GENERATE, StatusEnum.cyan],
		[PRStatusEnum.CANCELLED, StatusEnum.error]
	]);

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.listingType = this.route.snapshot.data["listingType"];
    this._purchaseRequestListHelper.setListingType(this.listingType);
    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
      if(res){
        this.selectedStock = res;
        this._pageConfig.stock_detail = this.selectedStock?.id;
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

  public getEnumData(){
    this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PR_STATUS})
    .pipe(
			this.pickFirstOrUntil(),
		  ).subscribe({
        next: res => {
          this.prStatusOptions = res;
          this.setListingTypePageConfig(this.prStatusOptions);
          this.isEnumDataLoaded = true;
          this._triggerSearch$.next();
        }
      })
  }

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

  public setListingTypePageConfig(statusOptions : Array<AutoCompleteOption<any>>) {
    if(this.listingType === InventoryPRListTypeEnum.PENDING){
      this._pageConfig.pr_status = statusOptions.filter(option => option?.value === PRStatusEnum.PR_CREATED || option?.value === PRStatusEnum.PR_SENT)
      .map(_x => _x?.id);
    }
    else {
      this._pageConfig.pr_status = statusOptions.filter(option => option?.value === PRStatusEnum.CANCELLED || option?.value === PRStatusEnum.PO_GENERATE)
      .map(_x => _x?.id);
    }

  }

	public onPageReload(): void {
		this._triggerSearch$.next();
	}

	public onAdd() {
		this.router.navigate(["../create"], {
			relativeTo: this.route
		});
	}

	public handleComboFilters(filtersData: any) {

		this._pageConfig.inventory_types = this.processFiltersData(filtersData.inventoryTypeSearch);
		this._pageConfig.pr_types = this.processFiltersData(filtersData.prType);
		this._pageConfig.priority = this.processFiltersData(filtersData.priority);
		this._pageConfig.pr_status = this.processFiltersData(filtersData.prStatus);
    if(filtersData?.date?.selectedItemId){
      this._pageConfig.pr_date = {
        type: filtersData?.date?.selectedDate ? 'exact' : 'range',
        date: filtersData?.date?.selectedDate ? formatDate(filtersData?.date?.selectedDate,DAYJS_DATE_FORMAT ) :  "",
        date_from: filtersData?.date?.selectedDateRange?.begin ? parseDate(filtersData?.date?.selectedDateRange?.begin, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT) : "",
        date_to: filtersData?.date?.selectedDateRange?.end ? parseDate(filtersData?.date?.selectedDateRange?.end, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT) : "",
      }
    }else{
      this._pageConfig.pr_date = undefined;
    }

		this._pageConfig.page_no = 1;
    if(!this._pageConfig.pr_status) this.setListingTypePageConfig(this.prStatusOptions);
    this._triggerSearch$.next();
	}

	processFiltersData(filterData: any[]): any[] | undefined {
		const filteredArray = filterData
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		return filteredArray?.length ? filteredArray : undefined;
	}

	public _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._purchaseRequestListHelper.getFilterConfigSearch();
	}

	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	private setTableConfig(): void {
		this.columns = this._purchaseRequestListHelper.getTableColumnHeaders(
			this.prNoTemplate,
			this.inventoryTypeTemplate,
			this.prStatusTemplate,
			this.prNoteTemplate,
			this.actionTemplate
		);

		if (this.listingType == InventoryPRListTypeEnum.PENDING) {
			this.modifiedColumns = this.columns.filter(item => item.fieldId !== "po_no");
		} else {
			this.modifiedColumns = this.columns;
		}
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	public viewPR(id: number) {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/view/${id}`], {
			queryParams: { listingType: this.listingType }
		});
	}


  public loadList(){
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
                : this.inventoryPurchaseRequestWrapperService.getAllPurchaseRequest(this._pageConfig).pipe(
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
                    this.purchaseRequestList = response.content ?? [];
                    this.totalItems = response.total_elements ?? 0;
                }
            }
        });
  }

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("purchase_request", {}, "inventoryPurchaseRequest"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryPurchaseRequest"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("purchase_request", {}, "inventoryPurchaseRequest"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}`
				}
			]
		});
	}
}
