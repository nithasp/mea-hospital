import { CommonModule, TitleCasePipe } from '@angular/common';
import { AfterViewInit,ChangeDetectorRef, Component, OnInit  } from '@angular/core';
import { PageEvent } from "@angular/material/paginator";
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { HeaderModule } from '@layout/header/header.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { ButtonComponent } from '@ui/button/button.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { IconComponent } from '@ui/icon/icon.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { removeEmptyOrNullFromObject } from "@shared/functions";

import { IInventoryMasterVendorFilters } from '@shared/models/interfaces/filters/IInventoryMasterVendorFilters';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { BaseComponent } from '@shared/components/base/base.component';
import { of, finalize } from "rxjs";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";

import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { formatLocalDateTime } from '@shared/functions';
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementItemListViewModel } from '@shared/models/view/inventory-master-supplier-management-item-list.view';
import { InventoryTypeEnum } from '@shared/enums/inventory-master.enum';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';

@Component({
	standalone: true,
	selector: "app-item-price",
	templateUrl: "./item-price.component.html",
	styleUrls: ["./item-price.component.scss"],
	imports: [
		CommonModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TranslocoModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		FiltersComboComponent,
		InputSlideToggleComponent,
		TitleCasePipe,
		ChipComponent,
		GenericTableModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		CardComponent,
		RouterLink
	]
})
export class ItemPriceComponent extends BaseComponent implements OnInit, AfterViewInit {
	constructor(
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
		this.setFilterConfigSearch();
	}

  public inventoryTypeEnum = InventoryTypeEnum;
	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("updated_date", {}, "inventoryMasterSupplier"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("updated_date", {}, "inventoryMasterSupplier"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "startDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "inventoryMasterSupplier"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "inventoryMasterSupplier"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryMasterSupplier")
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
	public inventoryTypeFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("inventory_type", {}, "inventoryMasterSupplier"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("inventory_type", {}, "inventoryMasterSupplier"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "inventory_type",
							labelName$: of(""),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: () => {
								return this.sharedWrapperService.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.INVENTORY_TYPE
								});
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public stockKeepingUnitFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("stock_keeping_unit_sku", {}, "inventoryMasterSupplier"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("stock_keeping_unit_sku", {}, "inventoryMasterSupplier"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "stock_keeping_unit_sku",
							labelName$: this.translocoService.selectTranslate(
								"stock_keeping_unit_sku",
								{},
								"inventoryMasterSupplier"
							),
							multiple: true,
							isSeacrchAble: true,
							isApiBased: true,
							isV2Apis: true,
							pageConfigV2: {
								page_no: 1,
								page_size: DEFAULT_PAGE_SIZE,
								search_in: "unit_english,unit_local",
								is_active: 1,
								module: "inventory",
								type: "sku-unit"
							},
							apiCallV2$: (pageConfig: any) => {
								return this.sharedWrapperService
									.getUnitAutoCompeleteOptions(pageConfig)
									.pipe(finalize(() => this.cdr.detectChanges()));
							}
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public commonId: number;

	public pageConfig: IInventoryMasterVendorFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	public filterConfig: Array<IFilterConfig> = [];
	public itemPriceList: Array<InventoryMasterSupplierManagementItemListViewModel> = [];
	public columns: Array<ITableColumn<InventoryMasterSupplierManagementItemListViewModel>> = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public resetBtnFilter = { value: false };
	public filtersComboList: IFiltersComboConfig[] = [];
	public supplierType: string = "";
	public vendorViewEnabled: boolean = false;
	public supplierViewEnabled: boolean = false;

	ngOnInit(): void {
		this.setFilterIdFromParams();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loaditemPriceList();
		}, TABLE_LOAD_DELAY);
	}
	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "inventoryMasterSupplier"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "inventoryMasterSupplier"),
							value: "item_name"
						},
						{
							id: "vendor_id",
							displayValue$: this.translocoService.selectTranslate("vendor_id", {}, "inventoryMasterSupplier"),
							value: "vendor_id"
						},
						{
							id: "vendor_name",
							displayValue$: this.translocoService.selectTranslate("vendor_name", {}, "inventoryMasterSupplier"),
							value: "vendor_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["vendor_id", "vendor_id"],
				fieldId: "vendor_id",
				width: "100px",
				hide: this.vendorViewEnabled
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["vendor_id", "vendor_name"],
				fieldId: "vendor_name",
				width: "150px",
				hide: this.vendorViewEnabled
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["inventory_item_details", "inventory_type", "name"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["inventory_item_details", "item_id"],
				fieldId: "item_id",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["inventory_item_details", "item_name"],
				fieldId: "item_name",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("purchasing_item_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["purchasing_item_name"],
				fieldId: "purchasing_item_name",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("stock_keeping_unit_sku", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["stock_keeping_unit", "unit_english"],
				fieldId: "stock_keeping_unit",
				width: "175px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("tmptpu", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["tmptpu"],
				fieldId: "tmptpu",
				width: "125px",
				hide: this.supplierViewEnabled
			},
			{
				columnLabel: this.translocoService.selectTranslate("sku_to_du", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["sku_to_du"],
				fieldId: "sku_to_du",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("purchase_price", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["purchase_price"],
				fieldId: "purchase_price",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("updated_date", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["updated_at"],
				fieldId: "updated_at",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("updated_by", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["updated_by_name"],
				fieldId: "updated_by_name",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterSupplier"),
				fieldId: "action",
				width: "80px"
			}
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [this.dateFilter, this.inventoryTypeFilter, this.stockKeepingUnitFilter];
	}

	public setFilterIdFromParams() {
		this.commonId =
			this.activatedRoute.snapshot.params["vendorID"] || this.activatedRoute.snapshot.params["supplierID"];
		if (this.activatedRoute.snapshot.params["vendorID"]) {
			this.vendorViewEnabled = true;
			this.pageConfig.vendor_id = this.commonId;
		} else {
			this.vendorViewEnabled = false;
			delete this.pageConfig.vendor_id;
		}
		if (this.activatedRoute.snapshot.params["supplierID"] && this.activatedRoute.snapshot.params["supplierType"]) {
			this.supplierViewEnabled = true;
			const supplierType = this.activatedRoute.snapshot.params["supplierType"];
			this.pageConfig.supplier_id = this.commonId;
			if (supplierType === "principal") {
				this.pageConfig.supplier_type = "Principal";
			} else if (supplierType === "manufacturer") {
				this.pageConfig.supplier_type = "Manufacturer";
			} else if (supplierType === "principal-manufacturer") {
				this.pageConfig.supplier_type = "Principal/Manufacturer";
			} else {
				delete this.pageConfig.supplier_type;
			}
		} else {
			this.supplierViewEnabled = false;
			delete this.pageConfig.supplier_id;
			delete this.pageConfig.supplier_type;
		}
	}

	public pageFilterReset(event: any): void {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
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
		this.loaditemPriceList();
	}
	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loaditemPriceList();
	}

	public handleComboFilters(filterData: any) {
		this.formatComboFilterParams(filterData);
		this.loaditemPriceList();
	}

	public formatComboFilterParams(filterData: any) {
		if (filterData.startDate?.selectedItemId == "exactDate" && !!filterData.startDate?.selectedDate) {
			this.pageConfig.updated_date = {
				type: "exact",
				date: filterData.startDate?.selectedDate
					? formatLocalDateTime(filterData.startDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (
			filterData.startDate?.selectedItemId == "dateRange" &&
			!!filterData.startDate?.selectedDateRange?.begin &&
			!!filterData.startDate?.selectedDateRange?.end
		) {
			this.pageConfig.updated_date = {
				type: "range",
				date_from: filterData?.startDate?.selectedDateRange?.begin
					? formatLocalDateTime(filterData?.startDate?.selectedDateRange.begin ?? "", "DD-MM-YYYY")
					: "",
				date_to: filterData?.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filterData?.startDate?.selectedDateRange.end ?? "", "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.updated_date;
		}

		if (filterData.inventory_type) {
			const checkedIds = filterData.inventory_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.inventory_type = checkedIds;
		}
		if (filterData.stock_keeping_unit_sku?.length) {
			const checkedIds = filterData.stock_keeping_unit_sku;
			this.pageConfig.sku_id = checkedIds;
		} else {
			delete this.pageConfig.sku_id;
		}
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public onView(row: any) {
		const inventoryTypeName = row?.inventory_item_details?.inventory_type?.name;
		const itemId = row?.id;
		if (inventoryTypeName === this.inventoryTypeEnum.MEDICINE) {
			this.router.navigateByUrl(`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/view/medicine/item/${itemId}`);
		} else if (inventoryTypeName === this.inventoryTypeEnum.SUPLLY) {
			this.router.navigateByUrl(`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/view/supply/item/${itemId}`);
		} else if (inventoryTypeName === this.inventoryTypeEnum.SERVICE) {
			this.router.navigateByUrl(`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/view/services/item/${itemId}`);
		} else if (inventoryTypeName === this.inventoryTypeEnum.EQUIPMENT_AN_ASSET) {
			this.router.navigateByUrl(`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/view/equipment_asset/item/${itemId}`);
		}else if (inventoryTypeName === this.inventoryTypeEnum.CONSUMABLE) {
			this.router.navigateByUrl(`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/view/consumable/item/${itemId}`);
		}
	}

	public loaditemPriceList() {
		this.isLoading = true;
		const filters = {
			...this.pageConfig
		};
		this.inventoryMasterSupplierManagementWrapperServices
			.getInventoryMasterVendorItemList(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.itemPriceList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
