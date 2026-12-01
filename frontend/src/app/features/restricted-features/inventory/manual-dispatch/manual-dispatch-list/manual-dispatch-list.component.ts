/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { catchError, finalize, Observable, of, startWith, Subject, switchMap, takeUntil, tap, timer } from "rxjs";

import { DecimalPipe } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, PAGE_LOAD_DELAY } from "@shared/constants/utility";
import { formatLocalDateTime, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryManualDispatchViewModel } from "@shared/models/view/inventory-Manual";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { ManualDispatchListHelper } from "./manual-dispatch-list.helper";

@Component({
	selector: "app-manual-dispatch-list",
	templateUrl: "./manual-dispatch-list.component.html",
	styleUrl: "./manual-dispatch-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }, ManualDispatchListHelper, DecimalPipe],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualDispatchListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("totalPurchaseTemplate") totalPurchaseTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private inventoryManualWrapperServices: InventoryManualWrapperServices,
		private manualDispatchListHelper: ManualDispatchListHelper,
		private headerStockStateService: InventoryHeaderStockStateService,
		private decimalPipe: DecimalPipe
	) {
		super();
	}

	public manualDispatchList: Array<InventoryManualDispatchViewModel> = [];
	public filterConfig: Array<IFilterConfig> = [];
	public columns: Array<any> = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
	public Status: Map<string, string> = new Map(
		Object.entries({
			Dispatched: "success",
			"Partial received": "purple",
			Pending: "danger",
			Rejected: "pink"
		})
	);
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	private _triggerSearch$: Subject<void> = new Subject();
	public resetBtnFilter = { value: false };
	public filtersComboList$: Observable<Array<IFiltersComboConfig>> = timer(0).pipe(
		switchMap(() => this.manualDispatchListHelper.getComboFilter())
	);
	public filterConfigSearch: Array<IFilterConfig> = [];
	public stockName: string;
	public stockSelected: InventoryMasterStockOverviewViewModel;

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
	}

	ngOnInit() {
		this.headerStockStateService._selectedStockInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe(res => {
			if (res) {
				this.stockSelected = res;
				this.stockName = res?.stock_type?.name;
				this.pageConfig.stock_detail = res?.id;

				this._triggerSearch$.next();
			}
		});
		this.subscribeManualDispatchList();
		this.setFilterConfigSearch();
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, PAGE_LOAD_DELAY);
	}

	private subscribeManualDispatchList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this.inventoryManualWrapperServices.getInventorManualDispatchList(this.pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.manualDispatchList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.isLoading = false;
				}
			});
	}

	public setTableConfig(): void {
		this.columns = this.manualDispatchListHelper.getTableColumnHeaders(
			this.idTemplate,
			this.statusTemplate,
			this.actionTemplate,
			this.totalPurchaseTemplate
		);
	}

	public setFilterConfigSearch(): void {
		this.filterConfigSearch = this.manualDispatchListHelper.getFilterConfigSearch();
	}

	public setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory_manual_dispatch", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}`
				},
				{
					label: this.translocoService.selectTranslate("inventory_manual_dispatch", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}/list`
				}
			]
		});
	}

	public handleComboFilters(filtersData: any) {
		if (filtersData.dateRange) {
			this.pageConfig.dispatch_date = {
				type: "range",
				date_from: filtersData.dateRange?.begin ? formatLocalDateTime(filtersData.dateRange?.begin, "DD-MM-YYYY") : "",
				date_to: filtersData.dateRange?.end ? formatLocalDateTime(filtersData.dateRange?.end, "DD-MM-YYYY") : ""
			};
		} else {
			delete this.pageConfig.dispatch_date;
		}

		const filterKeys = ["manualDispatchToStockType", "manualDispatchType", "priority", "status"];

		filterKeys.forEach(key => {
			if (filtersData[key]) {
				this.pageConfig[
					key.replace("manualDispatchToStockType", "destination_stock").replace("manualDispatchType", "dispatch_type")
				] = filtersData[key]
					.filter((element: { checked: boolean }) => element.checked)
					.map((element: { value: any }) => element.value);
			} else {
				delete this.pageConfig[key];
			}
		});

		this.pageConfig.stock_detail = this.stockSelected?.id;
		this.pageConfig.page_no = 1;
		this.cdr.detectChanges();
		this._triggerSearch$.next();
	}

	public handleFiltersSearch(filterData: any): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	public formatFilterParams(filterData: IFilterData): void {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(event: any): void {
		this.resetBtnFilter = { value: true };
		delete this.pageConfig.search_in;
		delete this.pageConfig.search_text;
		delete this.pageConfig.manual_receive_type;
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			stock_overview: this.stockSelected.id ?? null
		};
	}

	public dispatchAdded() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}/create`]);
	}

	public onView(row: any) {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}/view/${row.id}`]);
	}

	public calculateTotalPurchaseCost(items: any[]): string {
		let total = 0;

		items.forEach(item => {
			const quantity = item.quantity;
			const unitPrice = item.unit_price;
			const dispenseQty = item.dispense_qty;

			const batchTotal = quantity * unitPrice * dispenseQty;
			total += batchTotal;
		});

		return this.formatCurrency(total);
	}

	private formatCurrency(value: number): string {
		const formattedValue = this.decimalPipe.transform(value, "1.2-2");
		return formattedValue ? `${formattedValue}.-` : "";
	}

	getTooltipText(row: any): string {
		if (!row?.stock_manual_dispatch_items?.length) {
			return "";
		}
		const tooltipTexts = row.stock_manual_dispatch_items.map((item: any) => {
			const itemName = item.inventory_item_info?.item_name || "Unknown Item";
			const unit = item.inventory_item_info?.unit_du || 0;
			return `${itemName} x ${unit}`;
		});

		return tooltipTexts.join("\n");
	}
}
