import { AfterViewInit, ChangeDetectorRef, Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { FilterEnum } from '@shared/enums/filter.enum';
import { FiltersComboEnum } from '@shared/enums/filters-combo.enum';
import { removeEmptyOrNullFromObject } from '@shared/functions';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { IFiltersComboAutoComplete, IFiltersComboCheckbox, IFiltersComboConfig, IFiltersComboTabFiltersConfig, IFiltersComboTabListConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { IInventoryMasterStockOverviewFilters } from '@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { InventoryMasterOtherSetupWrapperService } from '@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { EMPTY, finalize, Observable, of } from 'rxjs';

@Component({
  selector: 'app-stock-overview-list',
  templateUrl: './stock-overview-list.component.html',
  styleUrl: './stock-overview-list.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterStockOverview" }]
})
export class StockOverviewListComponent extends BaseComponent implements AfterViewInit  {
  public pageConfig: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public stockList: Array<InventoryMasterStockOverviewViewModel> = [];
	public filterConfig: Array<IFilterConfig> = [];
	public columns: Array<ITableColumn<InventoryMasterStockOverviewViewModel>> = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public resetBtnFilter = { value: false };
	public filtersComboList: IFiltersComboConfig[] = [];
	public activeItemControl: FormControl<boolean | null> = new FormControl(false);

  public stockTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("stock_type", {}, "inventoryMasterStockOverview"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("stock_type", {}, "inventoryMasterStockOverview"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "stock_type",
							labelName$: this.translocoService.selectTranslate("stock_type", {}, "inventoryMasterStockOverview"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.STOCK_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

  public stockInfoFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("institution_type", {}, "inventoryMasterStockOverview"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("institution_type", {}, "inventoryMasterStockOverview"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "institution_type",
							labelName$: this.translocoService.selectTranslate("institution_type", {}, "inventoryMasterStockOverview"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.STOCK_INFO
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public stockCategoryFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("stock_category", {}, "inventoryMasterStockOverview"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("stock_category", {}, "inventoryMasterStockOverview"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "stock_category",
							labelName$: this.translocoService.selectTranslate(
								"stock_category",
								{},
								"inventoryMasterStockOverview"
							),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
							isSeacrchAble: true,
              isApiBased: true,
              isV2Apis: true,
              pageConfigV2: {
                page_no: 1,
                page_size: DEFAULT_PAGE_SIZE,
                is_active: 1
              },
              apiCallV2$: (pageConfigV2: any) => {             
								return this.otherSetupWrapperService.getStockCategoryListAutoCompeleteOptions(pageConfigV2);
              }
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public departmentFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("department", {}, "inventoryMasterStockOverview"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("department", {}, "inventoryMasterStockOverview"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "department",
							labelName$: this.translocoService.selectTranslate(
								"department",
								{},
								"inventoryMasterStockOverview"
							),
              isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
							isSeacrchAble: true,
              isApiBased: true,
              apiCall: true,
              pageConfigV1: {
                page_no: 1,
                page_size: DEFAULT_PAGE_SIZE,
                is_active: 1
              },
              apiCall$ :(pageConfigV1:any)=>{                
                if(!Array.isArray(pageConfigV1.q?.selectedIdOnTop)){                
                  const slectedIdArr = [pageConfigV1.q?.selectedIdOnTop];
                  delete pageConfigV1['q']?.selectedIdOnTop
                  pageConfigV1['q'].selectedIdOnTop = slectedIdArr;
                }            
                return this.opdWrapperService.getDepartmentForAutoComplete(pageConfigV1);

               }
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};


  constructor(
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
	private opdWrapperService: OpdWrapperService,
    private stockOverviewWrapperServices:InventoryMasterStockOverviewWrapperServices,
	private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private router: Router
	) {
		super();
    this.setFilterConfigSearch();
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loadStockList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public setTableConfig(): void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("stock_id", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["stock_id"],
				fieldId: "stock_id",
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("stock_name", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["stock_name"],
				fieldId: "stock_name",
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("stock_category", {}, "inventoryMasterStockOverview"),
				valueFieldPath: null,
				fieldId: "stock_category",
				width: "100px",
        formatter: (rowData: any, colDef?: any) => {
					return rowData?.stock_category?.stock_category_name;
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("stock_type", {}, "inventoryMasterStockOverview"),
				valueFieldPath: null,
				fieldId: "stock_type",
				width: "100px",
        formatter: (rowData: any, colDef?: any) => {
					return rowData?.stock_type?.name;
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("institution_type", {}, "inventoryMasterStockOverview"),
				valueFieldPath: null,
				fieldId: "institution_type",
				width: "100px",
        formatter: (rowData: any, colDef?: any) => {
					return rowData?.stock_info?.name;
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("institution_name", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["institution_name"],
				fieldId: "institution_name",
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("department_name", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("station_name", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryMasterStockOverview"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "80px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterStockOverview"),
				fieldId: "action",
				width: "80px"
			}
		];
	}

  

  public setComboFilterConfig() {
		this.filtersComboList = [ this.stockCategoryFilter, this.stockTypeFilter, this.stockInfoFilter,this.departmentFilter];
	}

	public handleComboFilters(filterData: any) {
    this.formatComboFilterParams(filterData);
		this.loadStockList();
  }

  public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadStockList();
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
							id: "stock_id",
							displayValue$: this.translocoService.selectTranslate("stock_id", {}, "inventoryMasterStockOverview"),
							value: "stock_id"
						},
						{
							id: "stock_name",
							displayValue$: this.translocoService.selectTranslate("stock_name", {}, "inventoryMasterStockOverview"),
							value: "stock_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public onEdit(row: any) {
    this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/edit/${row.id}`
		]);
  }

	public onView(row: any) {
    this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/view/${row.id}`
		]);
  }

	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			Active: StatusEnum.success
		})
	);

	public statusEnum = StatusEnum;

	public activeItemToggleChanged() {
		if (this.activeItemControl.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadStockList();
	}

	public pageFilterReset(event: any): void {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
    this.activeItemControl.setValue(null);
	}

	public formatComboFilterParams(filterData: any) {
		const stockTypechecked = filterData.stock_type?.filter((item: any) => item.checked);
		if (stockTypechecked?.length) {
			this.pageConfig.stock_type_id = stockTypechecked.map((item: any) => item.value);
		} else {
			delete this.pageConfig.stock_type_id;
		}

    const stockInfochecked = filterData.institution_type?.filter((item: any) => item.checked);
		if (stockInfochecked?.length) {
			this.pageConfig.institution_type = stockInfochecked.map((item: any) => item.value);
		} else {
			delete this.pageConfig.institution_type;
		}

		if (filterData.department) {
			this.pageConfig.department_uuid = [filterData.department];
		} else {
			delete this.pageConfig.department_uuid;
		}

		if (filterData.stock_category) {
			this.pageConfig.stock_category_id = [filterData.stock_category];
		} else {
			delete this.pageConfig.stock_category_id;
		}
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public formatFilterParams(filterData: IFilterData): void {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
    this.loadStockList();
	}



  onAddNew(){
    this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/create`
		]);
  }


  loadStockList() {
		this.isLoading = true;
		const filters = {	...this.pageConfig };
		this.stockOverviewWrapperServices.getStockList(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.stockList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}


}
