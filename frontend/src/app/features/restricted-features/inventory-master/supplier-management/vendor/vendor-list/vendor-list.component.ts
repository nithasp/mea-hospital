import { finalize } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { formatLocalDateTime, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IInventoryMasterVendorFilters } from "@shared/models/interfaces/filters/IInventoryMasterVendorFilters";
import { InventoryMasterSupplierManagementVendorViewModel } from "@shared/models/view/inventory-master-supplier-management-vendor.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { DuplicatePopupComponent } from "../../shared/duplicate-popup/duplicate-popup.component";

import { VendorListHelper } from "./vendor-list.helper";

@Component({
	selector: "app-vendor-list",
	templateUrl: "./vendor-list.component.html",
	styleUrls: ["./vendor-list.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }, VendorListHelper]
})
export class VendorListComponent extends BaseComponent implements AfterViewInit {
	public pageConfig: IInventoryMasterVendorFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public vendorList: Array<InventoryMasterSupplierManagementVendorViewModel> = [];
	public filterConfig: Array<IFilterConfig> = [];
	public columns: Array<ITableColumn<InventoryMasterSupplierManagementVendorViewModel>> = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public resetBtnFilter = { value: false };
	public filtersComboList: IFiltersComboConfig[] = [];
	public activeItemControl: FormControl<boolean | null> = new FormControl(false);

	constructor(
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private router: Router,
		private vendorListHelper: VendorListHelper,
		private matDialog: MatDialog
	) {
		super();
		this.setFilterConfigSearch();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loadVendorList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	loadVendorList() {
		this.isLoading = true;
		const filters = {
			...this.pageConfig
			//field_set: this.pageConfig.search_in
		};
		this.inventoryMasterSupplierManagementWrapperServices
			.getVendorList(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.vendorList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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
	public setComboFilterConfig() {
		this.filtersComboList = [this.vendorListHelper.dateFilter, this.vendorListHelper.companyRemarkFilter];
	}

	public activeItemToggleChanged() {
		if (this.activeItemControl.value) {
			this.pageConfig.company_status = 1;
		} else {
			delete this.pageConfig.company_status;
		}

		this.loadVendorList();
	}

	public setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["vendor_id"],
				fieldId: "vendor_id",
				width: "80px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_name", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["vendor_name"],
				fieldId: "vendor_name",
				width: "400px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("contact_info", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["contact_info"],
				fieldId: "contact_info",
				width: "80px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["create_date"],
				fieldId: "create_date",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "80px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark", {}, "inventoryMasterSupplier"),
				valueFieldPath: ["company_remark", "company_remark_name"],
				fieldId: "company_remark",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterSupplier"),
				fieldId: "action",
				width: "80px"
			}
		];
	}

	public handleComboFilters(filterData: any) {
		if (filterData.startDate?.selectedItemId == "exactDate" && !!filterData.startDate?.selectedDate) {
			this.pageConfig.start_date = {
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
			this.pageConfig.start_date = {
				type: "range",
				date_from: filterData?.startDate?.selectedDateRange?.begin
					? formatLocalDateTime(filterData?.startDate?.selectedDateRange.begin ?? "", "DD-MM-YYYY")
					: "",
				date_to: filterData?.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filterData?.startDate?.selectedDateRange.end ?? "", "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.start_date;
		}

		if (filterData?.companyRemark && !!filterData?.companyRemark) {
			this.pageConfig.company_remark = filterData?.companyRemark;
		} else {
			delete this.pageConfig.company_remark;
		}
		this.loadVendorList();
	}

	public onSyncErp(): void {}

	public onAddNew(): void {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/create`
		]);
	}

	public onEdit(row: any) {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/edit/${row.id}`
		]);
	}

	public onView(row: any) {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/view/${row.id}`
		]);
	}

	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			Active: StatusEnum.success
		})
	);

	public statusEnum = StatusEnum;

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
		this.loadVendorList();
	}

	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadVendorList();
	}
	public showActiveItemsControl: FormControl<boolean | null> = new FormControl(false);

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
