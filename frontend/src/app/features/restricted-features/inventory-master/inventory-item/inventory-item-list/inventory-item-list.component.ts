import { catchError, finalize, Observable, of, startWith, Subject, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { formatLocalDateTime, getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterInventoryItemStateService } from "@shared/services/local-services/state/inventory-master-inventory-item-state-service.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { InventoryItemListHelper } from "./inventory-item-list.helper";

@Component({
	selector: "app-inventory-item-list",
	templateUrl: "./inventory-item-list.component.html",
	styleUrls: ["./inventory-item-list.component.scss"],
})
export class InventoryItemListComponent extends BaseComponent implements AfterViewInit {
	protected inventoryItemList: Array<any> = [];

	protected filterConfigSearch: Array<IFilterConfig> = [];
	protected columns: Array<ITableColumn<any>> = [];
	protected totalItems: number = 0;
	protected isLoading: boolean = true;
	protected resetBtnFilter = { value: false };
	filtersComboList$: Observable<Array<IFiltersComboConfig>>;
	protected showActiveItemsControl: FormControl<boolean | null> = new FormControl(false);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.INVENTORY_MASTER_INVENTORY_ITEM_LIST
	);
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			active: StatusEnum.success,
			inactive: StatusEnum.error
		})
	);
	protected readonly StatusEnum = StatusEnum;

	private _pageConfig: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	private _triggerSearch$: Subject<void> = new Subject();
	protected tabName: any;
	inventoryType: any;

	constructor(
		private _inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private _inventoryMasterInventoryItemStateService: InventoryMasterInventoryItemStateService,
		private _translocoService: TranslocoService,
		private _cdr: ChangeDetectorRef,
		private _utilityService: UtilityService,
		private _inventoryItemListHelper: InventoryItemListHelper,
		private _router: Router,
		private _activateRoute: ActivatedRoute,
		private _sharedWrapperService: SharedWrapperService,
		private _breadcrumbV2: BreadcrumbV2Helper
	) {
		super();
		this.tabName = this._activateRoute.snapshot.url[1].path;
		this.filtersComboList$ = this._inventoryItemListHelper.getComboFilter(this.tabName);
		this._setFilterConfigSearch();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.getInventoryTypeEnumData()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: () => {
						this._setTableConfig();
						this._setConfigTabLoadbyType();
						this._subscribeInventoryItemList();
					},
					error: err => {
						console.error("Failed to load enum data:", err);
						this._subscribeInventoryItemList();
					}
				});
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	getInventoryTypeEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.INVENTORY_TYPE
		};
		return this._sharedWrapperService.getEnumType(filters).pipe(
			this.pickFirstOrUntil(),
			tap({
				next: response => {
					this.inventoryType = response;
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					throw err;
				}
			})
		);
	}

	protected showActiveItemToggle() {
		if (this.showActiveItemsControl.value) {
			this._pageConfig.is_active = 1;
		} else {
			delete this._pageConfig.is_active;
		}
		this._subscribeInventoryItemList();
	}

	protected handleComboFilters(filtersData: any) {
		delete this._pageConfig.stock_status;
		delete this._pageConfig.category_id;
		delete this._pageConfig.sub_category_id;

		if (filtersData.group_date?.selectedItemId === "groupAll") {
			this._pageConfig.start_date = {
				type: "range",
				date_from: filtersData.group_date?.selectedDateRange
					? formatLocalDateTime(filtersData.group_date.selectedDateRange.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.group_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.group_date.selectedDateRange.end, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.group_date?.selectedItemId === "groupDateRange") {
			this._pageConfig.start_date = {
				type: "range",
				date_from: filtersData.group_date?.selectedDateRange
					? formatLocalDateTime(filtersData.group_date.selectedDateRange.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.group_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.group_date.selectedDateRange.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this._pageConfig.start_date;
		}

		const checkedStockStatus = filtersData.stock_status
			.filter(({ checked }: any) => checked)
			.map(({ value }: any) => value);
		if (checkedStockStatus.length > 0) {
			this._pageConfig.stock_status = checkedStockStatus;
		}
		if (filtersData.category_item_id) {
			this._pageConfig.category_id = filtersData.category_item_id;
		}
		if (filtersData.sub_category_id) {
			this._pageConfig.sub_category_id = filtersData.sub_category_id;
		}

		this._pageConfig.page_no = 1;
		this._triggerSearch$.next();
	}

	protected handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected pageFilterReset(event: any): void {
		this._pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
		this.showActiveItemsControl.setValue(null);
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onAdd(): void {
		this._router.navigate([`/inventory-master/inventory-items/create/${this.tabName}/item`]);
	}

	protected onEdited(row: any): void {
		this._router.navigate([`/inventory-master/inventory-items/edit/${this.tabName}/item/${row.id}`]);
		this._inventoryMasterInventoryItemStateService.setInventoryItemMode("edit");
	}

	private _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._inventoryItemListHelper.getFilterConfigSearch();
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _setTableConfig(): void {
		this.columns = this._inventoryItemListHelper.getTableColumnHeaders();
	}

	private _setConfigTabLoadbyType(): void {
		if (!this.inventoryType) return;

		const normalizedTabName = this.tabName.toLowerCase().replace(/[_&]/g, "").replace(/s$/, "");
		const relevantId = this.inventoryType.find((item: any) => {
			const normalizedValue =
				typeof item.value === "string" ? item.value.toLowerCase().replace(/ [&]/g, "").replace(/ /g, "") : "";
			return normalizedValue.includes(normalizedTabName);
		})?.id;

		if (!relevantId) return;

		this._pageConfig = { ...this._pageConfig, inventory_type: [relevantId] };
	}

	private _subscribeInventoryItemList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._inventoryMasterInventoryItemWrapperServices.getInventoryItemList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
							this._cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.inventoryItemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	private setBreadcrumbV2() {
		this._breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("inventory_item", {}, "inventoryMasterInventoryItem"),
			items: [
				{
					label: this._translocoService.selectTranslate("all_inventory_type", {}, "inventoryMasterInventoryItem"),
					url: `/inventory-master/inventory-items/list/all`
				}
			]
		});
	}

	protected onView(row: any): void {
		this._router.navigate([`/inventory-master/inventory-items/view/${this.tabName}/item/${row.id}`]);
	}
}
