import { finalize } from "rxjs";

import { AfterViewInit, Component, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { SupplierTypeEnum } from "@shared/enums/inventory-master.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import {
	formatLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IInventoryMasterSupplierFilters } from "@shared/models/interfaces/filters/IInventoryMasterSupplierFilters";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { DuplicatePopupComponent } from "../../shared/duplicate-popup/duplicate-popup.component";

import { SupplierListHelper } from "./supplier-list.helper";

@Component({
	selector: "app-supplier-list",
	templateUrl: "./supplier-list.component.html",
	styleUrls: ["./supplier-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }, SupplierListHelper]
})
export class SupplierListComponent extends BaseComponent implements AfterViewInit {
	@ViewChild("contactInfo") contactInfoTemplate!: TemplateRef<any>;
	@ViewChild("status") statusTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public tabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "principal",
			icon: "staff",
			path: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/principal`
		},
		{
			tabName: "manufacturer",
			icon: "staff",
			path: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/manufacturer`
		},
		{
			tabName: "principal_manufacturer",
			icon: "staff",
			path: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/principal-manufacturer`
		}
	];
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.INVENTORY_MASTER_SUPPLIER_LIST);
	public listingTileEnum = ListingTileEnum;
	public statusEnum = StatusEnum;
	public supplierList: Array<InventoryMasterSupplierViewModel> = [];
	public columns: Array<ITableColumn<InventoryMasterSupplierViewModel>> = [];
	public sessionFilterData: IFilterData;
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public activeItemControl: FormControl<boolean | null> = new FormControl(false);
	public resetBtnFilter = { value: false };
	public filterConfig: Array<IFilterConfig> = [];
	public filtersComboList: IFiltersComboConfig[] = [];
	private pageConfig: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public supplierType: string;
	public isEnumLoading = false;
	public supplierTypeOptions: Array<AutoCompleteOption<any>> = [];
	public supplierTypeEnum = SupplierTypeEnum;

	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private supplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private supplierListHelper: SupplierListHelper,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit(): void {
		this.supplierType = this.router.url.split("/").pop() ?? "";
		this.getEnumData();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setFilterConfig();
			this.setComboFilterConfig();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public getEnumData() {
		this.isEnumLoading = true;
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.SUPPLIER_TYPE })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: supplierTypes => {
					this.supplierTypeOptions = supplierTypes;

					const selectedTabStatusId = this.supplierTypeOptions
						?.filter(_x => {
							if (this.supplierType === "principal") {
								return _x.value === this.supplierTypeEnum.PRINCIPAL;
							} else if (this.supplierType === "manufacturer") {
								return _x.value === this.supplierTypeEnum.MANUFACTURER;
							} else {
								return _x.value === this.supplierTypeEnum.PRINCIPAL_MANUFACTURER;
							}
						})
						.map(_y => _y.id);

					this.pageConfig.supplier_type = selectedTabStatusId;
					this.loadSupplierList();
				}
			});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.INVENTORY_MASTER_SUPPLIER_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadSupplierList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT as string
		);
	}

	public setFilterConfig() {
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
							id: "supplier_id",
							displayValue$: this.translocoService.selectTranslate("supplier_id", {}, "inventoryMasterSupplier"),
							value: "supplier_id"
						},
						{
							id: "supplier_name",
							displayValue$: this.translocoService.selectTranslate("supplier_name", {}, "inventoryMasterSupplier"),
							value: "supplier_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [this.supplierListHelper.dateFilter, this.supplierListHelper.companyRemarkFilter];
	}

	public routeToAdd(): void {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/create`
		]);
	}

	public routeToEdit(supplierId: number): void {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/edit/${supplierId}`
		]);
	}

	public routeToView(supplierId: number): void {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/view/${supplierId}`
		]);
	}

	public loadSupplierList() {
		this.isLoading = true;
		this.supplierManagementWrapperServices
			.getInventoryMasterSupplierList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.supplierList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadSupplierList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadSupplierList();
	}

	public activeItemToggleChanged() {
		if (this.activeItemControl.value) {
			this.pageConfig.company_status = 1;
		} else {
			delete this.pageConfig.company_status;
		}
		this.loadSupplierList();
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadSupplierList();
	}

	public handleComboFilters(filtersData: any) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatComboFilterParams(filtersData);
		this.loadSupplierList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.startDate?.selectedItemId == "exactDate" && !!filtersData.startDate?.selectedDate) {
			this.pageConfig.start_date = {
				type: "exact",
				date: filtersData.startDate?.selectedDate
					? formatLocalDateTime(filtersData.startDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (
			filtersData.startDate?.selectedItemId == "dateRange" &&
			!!filtersData.startDate?.selectedDateRange?.begin &&
			!!filtersData.startDate?.selectedDateRange?.end
		) {
			this.pageConfig.start_date = {
				type: "range",
				date_from: filtersData.startDate?.selectedDateRange
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.start_date;
		}
		if (filtersData.companyRemark) {
			const checkedIds = filtersData.companyRemark;
			this.pageConfig.company_remark = checkedIds;
		} else {
			delete this.pageConfig.company_remark;
		}
	}

	public pageFilterReset(event: any): void {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			supplier_type: this.pageConfig.supplier_type
		};
	}

	private setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("supplier_id", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["supplier_id"],
				fieldId: "supplier_id",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("supplier_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["supplier_name"],
				fieldId: "supplier_name",
				width: "360px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("contact_info", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "contactInfo",
				width: "80px",
				cellTemplate: this.contactInfoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("create_date", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["create_date"],
				fieldId: "start_date",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("company_status", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "status",
				width: "80px",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["company_remark", "company_remark_name"],
				fieldId: "remark",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterSupplier"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				cellTemplate: this.actionTemplate
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate(
				this.supplierType.replace("-", "_"),
				{},
				"inventoryMasterSupplier"
			),
			items: [
				{
					label: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate("supplier", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate(
						this.supplierType.replace("-", "_"),
						{},
						"inventoryMasterSupplier"
					),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}`
				}
			]
		});
	}

	onduplicate(data: any) {
		this.matDialog
			.open(DuplicatePopupComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: data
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
}
