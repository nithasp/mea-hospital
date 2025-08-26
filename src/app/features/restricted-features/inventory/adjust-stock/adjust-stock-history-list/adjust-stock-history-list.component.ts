import { AfterViewInit, Component, OnInit } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PAGE_SIZE_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig,IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { removeEmptyOrNullFromObject, formatLocalDateTime } from "@shared/functions";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { of, finalize } from "rxjs";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { set } from "lodash";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { InventoryOrganizationStaffTypeEnum } from "@shared/enums/inventory.enum";

@Component({
  selector: 'app-adjust-stock-history-list',
  templateUrl: './adjust-stock-history-list.component.html',
  styleUrl: './adjust-stock-history-list.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryAdjustStock" }]
})
export class AdjustStockHistoryListComponent extends BaseComponent implements OnInit, AfterViewInit {
  public isLoading = false;
	public historyLogItemConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	public historyLogTotalItems: number = 0;
	public historyLogItemList: Array<IAdjustStockHistoryLog> = [];
	public historyLogItemColumns: any[] = []; 
  public filterConfigSearch: Array<IFilterConfig> = [];
  public pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

  public filtersComboList: IFiltersComboConfig[] = [];
  public resetBtnFilter = { value: false };
  public isListLoading: boolean = false;
  public companyDetails?: CompanyViewModel;
  public masterTypes: IPageableData<IMasterData>;
  public orgStaffIds = Array<number>;

  public adjustDateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("adjust_date", {}, "inventoryAdjustStock"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("adjust_date", {}, "inventoryAdjustStock"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "adjustDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [								
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "inventoryAdjustStock"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "inventoryAdjustStock"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryAdjustStock"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryAdjustStock")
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

  public adjustedByFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("adjust_by", {}, "inventoryAdjustStock"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("adjust_by", {}, "inventoryAdjustStock"),
				tabFiltersConfig: [
          {
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "adjust_by",
							labelName$: of(""),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
							isSeacrchAble: true,             
							dataObs$: (pageConfig: any, search: string) => {

                // set(pageConfig, "q.filters", { ...pageConfig?.q?.filters, medicalPartyType: this.masterTypes.items?.find(
                //   (item: any) => item.label === InventoryOrganizationStaffTypeEnum.MEDICAL)?.idInt as number});
                set(pageConfig, "q.filters", { ...pageConfig?.q?.filters, organizationStaffType: this.orgStaffIds }); 
								set(pageConfig, "q.searches", { ...pageConfig?.q?.searches, staffFullName: search });        
                 
                if(!Array.isArray(pageConfig.q?.selectedIdOnTop)){                
                  const slectedIdArr = [pageConfig.q?.selectedIdOnTop];
                  delete pageConfig['q']?.selectedIdOnTop
                  pageConfig['q'].selectedIdOnTop = slectedIdArr;
                }                         
								return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig);
							},
						} as any as IFiltersComboAutoComplete<any>
					},
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	constructor(
    private translocoService: TranslocoService,
    private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    private utilityService: UtilityService,
    private staffWrapperService: StaffWrapperService,
    private companyWrapperService: CompanyWrapperService,
    private masterDataService: MasterDataService,
  ) {
		super();
    this.setFilterConfigSearch();
	}

	ngOnInit(): void {
    this.getCompanyDetails();   
    this.getMasterTypes();
    this.getHistoryLogList();
	}

  public getCompanyDetails() {
    this.companyWrapperService
      .getFirstCompanyDetails()
      .pipe(
       this.pickFirstOrUntil()
      )
      .subscribe({
        next: response => {
          this.companyDetails = response;
        },
        error: err => {}
      });
    }

    private getMasterTypes() {
      this.masterDataService
        .getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
        .pipe(
          this.pickFirstOrUntil()
        )
        .subscribe({
          next: response => {
            this.masterTypes = response;
            const masterTypesArr = response as any;
            this.orgStaffIds = (masterTypesArr.items).filter((_x:any) =>(
              _x.label === InventoryOrganizationStaffTypeEnum.MEDICAL || 
              _x.label === InventoryOrganizationStaffTypeEnum.NON_MEDICAL ||
              _x.label === InventoryOrganizationStaffTypeEnum.OTHER
            ))
						.map((_y:any)=> _y.idInt);            
            }
        });
    }

  public getHistoryLogList(){
    this.isListLoading = true;  
      this.stockOverviewWrapperServices.getHistoryList(this.pageConfig).pipe(this.pickUntil())
			.subscribe({
        next : (res)=>{
            this.historyLogItemList = res.content ?? [];
            this.historyLogTotalItems = res.total_elements ?? 0;
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
        complete: ()=> this.isListLoading = false
      });
  }

	ngAfterViewInit(): void {
		setTimeout(() => {
      this.setComboFilterConfig();
			this.sethistoryLogTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get historyLogPageNumber(): number {
		return (this.historyLogItemConfig.page_no as number) || 1;
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public setFilterConfigSearch(): void {
		this.filterConfigSearch = [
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
							id: "adjust_no",
							displayValue$: this.translocoService.selectTranslate("adjust_no", {}, "inventoryAdjustStock"),
							value: "adjust_no"
						},
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

  public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.getHistoryLogList();
	}

  public pageFilterReset(event: any): void {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
	}

  public setComboFilterConfig() {
		this.filtersComboList = [this.adjustDateFilter, this.adjustedByFilter];
	}

  public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.getHistoryLogList();
	}
  
  public formatComboFilterParams(filtersData: any) {
		if (filtersData.adjustDate?.selectedItemId == "exactDate") {
			this.pageConfig.adjust_date = {
				type: "exact",
				date: filtersData.adjustDate?.selectedDate
					? formatLocalDateTime(filtersData.adjustDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.adjustDate?.selectedItemId == "dateRange") {
			this.pageConfig.adjust_date = {
				type: "range",
				date_from: filtersData.adjustDate?.selectedDateRange
					? formatLocalDateTime(filtersData.adjustDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.adjustDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.adjustDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.adjust_date;
		}
    if (filtersData.adjust_by) {
			if (!Array.isArray(filtersData.adjust_by)) {
				const slectedIdArr = [filtersData.adjust_by];
				this.pageConfig.adjust_by = slectedIdArr[0];
			} else {
				this.pageConfig.adjust_by = filtersData.adjust_by;
			}
		}else{
      delete this.pageConfig.adjust_by;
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

	public historyLogPageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
    this.getHistoryLogList();
	}

	private sethistoryLogTableConfig() {
		this.historyLogItemColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("adjust_no", {}, "inventoryAdjustStock"),
				valueFieldPath: ["adjust_no"],
				fieldId: "adjust_no",
				width: "140px"
			},			
			{
				columnLabel: this.translocoService.selectTranslate("adjust_by", {}, "inventoryAdjustStock"),
				valueFieldPath: ["adjust_by"],
				fieldId: "adjust_by",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("adjust_date", {}, "inventoryAdjustStock"),
				valueFieldPath: ["adjust_date"],
				fieldId: "adjust_date",
				width: "140px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("note", {}, "inventoryAdjustStock"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "100px"
			},
		];
	}
}


interface IAdjustStockHistoryLog { 
  adjust_no : string;
  adjust_by : string;
  adjust_date : string;
  note : string;
}