import { ChangeDetectorRef, Injectable } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { InventoryOrganizationStaffTypeEnum, InventoryPOReceiveListTypeEnum, POStatusEnum } from "@shared/enums/inventory.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { getCurrentDateTime } from "@shared/functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EMPTY, finalize, map, Observable, of, Subject, take } from "rxjs";
import { set } from "lodash";
@Injectable()
export class PurchaseOrderReceiveListHelper {
  public poStatusEnum = POStatusEnum;
  public listingType: string;
  public listingTypeEnum = InventoryPOReceiveListTypeEnum;
  public companyDetails?: CompanyViewModel;
  public masterTypes: IPageableData<IMasterData>;
  public orgStaffIds = Array<number>;
  constructor(
		private translocoService: TranslocoService,
    private sharedWrapperService: SharedWrapperService,
    private activatedRoute: ActivatedRoute,
    private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
    private masterDataService: MasterDataService,
		private cdr: ChangeDetectorRef
	) {
    this.listingType = this.activatedRoute.snapshot.data["listingType"];
    this.getMasterTypes();
    this.getCompanyDetails();
  }

	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("receive_date", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("receive_date", {}, "inventoryPurchaseOrderReceive"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "receiveDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
                {
                  id: "exactDate",
                  displayValue$: this.translocoService.selectTranslate("exact_date", {}, "inventoryPurchaseOrderReceive"),
                  data: {
                    label$: this.translocoService.selectTranslate("exact_date", {}, "inventoryPurchaseOrderReceive"),
                    type: "date",
                    placeholder$: this.translocoService.selectTranslate("exact_date", {}, "inventoryPurchaseOrderReceive")
                  },
                  defaultValue: getCurrentDateTime('YYYY-MM-DD')
                },
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("select_date_range", {}, "inventoryPurchaseOrderReceive"),
									data: {
										label$: this.translocoService.selectTranslate("select_date_range", {}, "inventoryPurchaseOrderReceive"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryPurchaseOrderReceive"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryPurchaseOrderReceive")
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

  public receiveTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("receive_type", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("receive_type", {}, "inventoryPurchaseOrderReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "receive_type",
							labelName$: this.translocoService.selectTranslate("receive_type", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_RECEIVE_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
	
  public poTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "po_type",
							labelName$: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public priorityFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("priority", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("priority", {}, "inventoryPurchaseOrderReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
          {
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "priority",
							labelName$: this.translocoService.selectTranslate("priority", {}, "inventoryTransferStockIn"),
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

  public poStatusFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "po_status",
							labelName$: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
							isPaginatedData: false,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							selectedColor: "accent",
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_PO_STATUS
								})
                .pipe(map(_x => _x.filter(_y => this.getPoStatusByTab(_y))));
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
   
  public createdByFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("created_by", {}, "inventoryPurchaseOrderReceive"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("created_by", {}, "inventoryPurchaseOrderReceive"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "created_by",
							labelName$: this.translocoService.selectTranslate(
								"created_by",
								{},
								"inventoryPurchaseOrderReceive"
							),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: false,
							isSeacrchAble: true,             
							dataObs$: (pageConfig: any, search: string) => {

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
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

  private getPoStatusByTab(val: AutoCompleteOption<any>) {
    if (this.listingType === this.listingTypeEnum.ARRIVE) {
      return(
        val.label === this.poStatusEnum.ARRIVED ||
        val.label === this.poStatusEnum.PARTIAL_RECEIVE
      );
    }else if(this.listingType === this.listingTypeEnum.WRONG_INV){
      return (
        val.label === this.poStatusEnum.ARRIVED ||
        val.label === this.poStatusEnum.PARTIAL_RECEIVE ||
        val.label === this.poStatusEnum.COMPLETE
      );
    }else if(this.listingType === this.listingTypeEnum.COMPLETE){
      return (       
        val.label === this.poStatusEnum.COMPLETE || 
        val.label === this.poStatusEnum.CANCELLED    
      );
    }
    return of([]);
  }

  public getCompanyDetails() {
    this.companyWrapperService
      .getFirstCompanyDetails()
      .pipe(
        take(1)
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
          take(1)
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
  }
