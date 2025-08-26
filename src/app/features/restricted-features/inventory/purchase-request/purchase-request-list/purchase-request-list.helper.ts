import { ElementRef, Injectable, TemplateRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { InventoryPRListTypeEnum, PRStatusEnum } from "@shared/enums/inventory.enum";
import { getCurrentDateTime } from "@shared/functions";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboCheckbox, IFiltersComboConfig, IFiltersComboGroupDate, IFiltersComboTabFiltersConfig, IFiltersComboTabListConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { Observable, of, pipe, switchMap } from "rxjs";






@Injectable()
export class PurchaseRequestListHelper {

  constructor(
		private _translocoService: TranslocoService,
    private _sharedWrapperService: SharedWrapperService
  ){

  }
  public listingType: string;

  setListingType(listingType: string): void {
    this.listingType = listingType;
}

  getComboFilter(): Observable<IFiltersComboConfig[]> {
    const filterConfig : IFiltersComboConfig[] = [
      {
        filterName$: this._translocoService.selectTranslate("pr_date", {}, "inventoryPurchaseRequest"),
        showTabs: false,
        tabList: [
          {
            tabName$: of(""),
            showHeaderText: true,
            showSelectionCount: false,
            headerText$: this._translocoService.selectTranslate("pr_date", {}, "inventoryPurchaseRequest"),
            tabFiltersConfig: [
              {
                filterType: FiltersComboEnum.GROUP_DATE,
                filterConfig: {
                  id: "date",
                  changeType: "submit",
                  displayType: "radio",
                  items: [
                    {
                      id: "currentDate",
                      displayValue$: this._translocoService.selectTranslate("current_date", {}, "inventoryPurchaseRequest"),
                      data: {
                        label$: this._translocoService.selectTranslate("current_date", {}, "inventoryPurchaseRequest"),
                        type: "date",
                        placeholder$: this._translocoService.selectTranslate("current_date", {}, "inventoryPurchaseRequest")
                      },
                      defaultValue: getCurrentDateTime('YYYY-MM-DD')
                    },
                    {
                      id: "dateRange",
                      displayValue$: this._translocoService.selectTranslate("date_range", {}, "inventoryPurchaseRequest"),
                      data: {
                        label$: this._translocoService.selectTranslate("date_range", {}, "inventoryPurchaseRequest"),
                        type: "date-range",
                        dateRangePlaceholder: {
                          startDate$: this._translocoService.selectTranslate("start_date", {}, "inventoryPurchaseRequest"),
                          endDate$: this._translocoService.selectTranslate("end_date", {}, "inventoryPurchaseRequest")
                        }
                      }
                    }
                  ]
                } as IFiltersComboGroupDate
              }
            ] as Array<IFiltersComboTabFiltersConfig>
      }]},
      {
        filterName$: this._translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
        showTabs: false,
        tabList: [
          {
            tabName$: of(""),
            showHeaderText: false,
            showSelectionCount: false,
            headerText$: this._translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
            tabFiltersConfig: [
              {
                filterType: FiltersComboEnum.GROUP_CHECKBOX,
                filterConfig: {
                  id: "inventoryTypeSearch",
                  labelName$: this._translocoService.selectTranslate("inventory_type", {}, "inventoryStockBalance"),
                  isPaginatedData: false,
                  isAsyncData: false,
                  showSelectionCount: true,
                  multiple: true,
                  isSeacrchAble: false,
                  dataObs$: () =>{
                    return this._sharedWrapperService.getEnumTypeComboFilter({
                      enum_type : EnumTypesApiEnum.INVENTORY_TYPE
                    })
                  }
                } as IFiltersComboCheckbox<any>
              },
            ] 
          },
          
        ] as Array<IFiltersComboTabListConfig>
      },
      {
        filterName$: this._translocoService.selectTranslate("pr_type", {}, "inventoryPurchaseRequest"),
        showTabs: false,
        tabList: [
          {
            tabName$: of(""),
            showHeaderText: false,
            showSelectionCount: false,
            headerText$: this._translocoService.selectTranslate("pr_type", {}, "inventoryPurchaseRequest"),
            tabFiltersConfig: [
              {
                filterType: FiltersComboEnum.GROUP_CHECKBOX,
                filterConfig: {
                  id: "prType",
                  labelName$: this._translocoService.selectTranslate("pr_type", {}, "inventoryPurchaseRequest"),
                  isPaginatedData: false,
                  isAsyncData: false,
                  showSelectionCount: true,
                  multiple: true,
                  isSeacrchAble: false,
                  dataObs$: () =>{
                    return this._sharedWrapperService.getEnumTypeComboFilter({
                      enum_type : EnumTypesApiEnum.PR_TYPE
                    })
                    
                  }
                } as IFiltersComboCheckbox<any>
              },
            ] 
          },
          
        ] as Array<IFiltersComboTabListConfig>
      },
      {
        filterName$: this._translocoService.selectTranslate("priority", {}, "inventoryPurchaseRequest"),
        showTabs: false,
        tabList: [
          {
            tabName$: of(""),
            showHeaderText: false,
            showSelectionCount: false,
            headerText$: this._translocoService.selectTranslate("priority", {}, "inventoryPurchaseRequest"),
            tabFiltersConfig: [
              {
                filterType: FiltersComboEnum.GROUP_CHECKBOX,
                filterConfig: {
                  id: "priority",
                  labelName$: this._translocoService.selectTranslate("priority", {}, "inventoryPurchaseRequest"),
                  isPaginatedData: false,
                  isAsyncData: false,
                  showSelectionCount: true,
                  multiple: true,
                  isSeacrchAble: false,
                  dataObs$: () =>{
                    return this._sharedWrapperService.getEnumTypeComboFilter({
                      enum_type : EnumTypesApiEnum.INVENTORY_PRIORITY
                    })
                  }
                } as IFiltersComboCheckbox<any>
              },
            ] 
          },
          
        ] as Array<IFiltersComboTabListConfig>
      },
      {
        filterName$: this._translocoService.selectTranslate("pr_status", {}, "inventoryPurchaseRequest"),
        showTabs: false,
        tabList: [
          {
            tabName$: of(""),
            showHeaderText: false,
            showSelectionCount: false,
            headerText$: this._translocoService.selectTranslate("pr_status", {}, "inventoryPurchaseRequest"),
            tabFiltersConfig: [
              {
                filterType: FiltersComboEnum.GROUP_CHECKBOX,
                filterConfig: {
                  id: "prStatus",
                  labelName$: this._translocoService.selectTranslate("pr_status", {}, "inventoryPurchaseRequest"),
                  isPaginatedData: false,
                  isAsyncData: false,
                  showSelectionCount: true,
                  multiple: true,
                  isSeacrchAble: false,
                  dataObs$: () =>{

                    return this._sharedWrapperService.getEnumTypeComboFilter({
                      enum_type : EnumTypesApiEnum.PR_STATUS
                    }).pipe(
                      switchMap(res => {
                        if (this.listingType === InventoryPRListTypeEnum.PENDING) {
                          const data = res.filter(item => item.label === PRStatusEnum.PR_CREATED || item.label === PRStatusEnum.PR_SENT);
                          return of(data);
                        } else {
                          const data = res.filter(item => item.label === PRStatusEnum.CANCELLED || item.label === PRStatusEnum.PO_GENERATE);
                          return of(data);
                        }
                      })
                    );
                    
                  }
                } as IFiltersComboCheckbox<any>
              },
            ] 
          },
          
        ] as Array<IFiltersComboTabListConfig>
      },
      
      ]

    return of(filterConfig);
  }

  getFilterConfigSearch() : Array<IFilterConfig> {
    const filters: Array<IFilterConfig> = [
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
							id: "pr_no",
							displayValue$: this._translocoService.selectTranslate("pr_no", {}, "inventoryPurchaseRequest"),
							value: "pr_no"
						},
						{
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("item_name", {}, "inventoryPurchaseRequest"),
							value: "item_name"
						},
						{
							id: "item_id",
							displayValue$: this._translocoService.selectTranslate("item_id", {}, "inventoryPurchaseRequest"),
							value: "item_id"
						},
            {
							id: "vendor_id",
							displayValue$: this._translocoService.selectTranslate("vendor_id", {}, "inventoryPurchaseRequest"),
							value: "vendor_id"
						},
            {
							id: "vendor_name",
							displayValue$: this._translocoService.selectTranslate("vendor_name", {}, "inventoryPurchaseRequest"),
							value: "vendor_name"
						},
            {
							id: "created_by_name",
							displayValue$: this._translocoService.selectTranslate("create_by", {}, "inventoryPurchaseRequest"),
							value: "create_by"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
    ];
    return filters;
  }


  getTableColumnHeaders(
		prNoTemplate: TemplateRef<ElementRef<HTMLElement>>,
		inventoryTypeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		prStatusTemplate: TemplateRef<ElementRef<HTMLElement>>,
		prNoteTemplate: TemplateRef<ElementRef<HTMLElement>>,
		actionTemplate: TemplateRef<ElementRef<HTMLElement>>,
	): any[] {
    return [
      {
				columnLabel: this._translocoService.selectTranslate("pr_no", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "pr_no",
				width: "15%",
				hide: false,
				show: true,
        cellTemplate: prNoTemplate
			},
      {
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "inventory_type",
				width: "15%",
				hide: false,
				show: true,
        cellTemplate: inventoryTypeTemplate
			},
      {
				columnLabel: this._translocoService.selectTranslate("pr_date", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["pr_date"],
				fieldId: "pr_date",
				width: "15%",
				hide: false,
				show: true,
			},
      {
				columnLabel: this._translocoService.selectTranslate("pr_status", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "pr_status",
				width: "15%",
				hide: false,
				show: true,
        cellTemplate: prStatusTemplate
			},
      {
				columnLabel: this._translocoService.selectTranslate("po_no", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["po_no"],
				fieldId: "po_no",
				width: "15%",
				hide: false,
				show: true,
			},
      {
				columnLabel: this._translocoService.selectTranslate("create_by", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by",
				width: "15%",
				hide: false,
				show: true,
			},
      {
				columnLabel: this._translocoService.selectTranslate("pr_note", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "pr_note",
				width: "15%",
				hide: false,
				show: true,
        cellTemplate: prNoteTemplate
			},
      {
				columnLabel: this._translocoService.selectTranslate("action", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "action",
				width: "15%",
				hide: false,
				show: true,
        cellTemplate: actionTemplate
			},
    ];
  }
}