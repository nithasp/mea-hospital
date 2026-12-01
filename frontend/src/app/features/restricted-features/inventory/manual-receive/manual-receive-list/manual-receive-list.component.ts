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
import { InventoryManualReceieveViewModel } from "@shared/models/view/inventory-Manual";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { ManualReceiveListHelper } from "./manual-receive-list.helper";

@Component({
	selector: "app-manual-receive-list",
	templateUrl: "./manual-receive-list.component.html",
	styleUrl: "./manual-receive-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }, ManualReceiveListHelper, DecimalPipe],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualReceiveListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private inventoryManualWrapperServices: InventoryManualWrapperServices,
		private headerStockStateService: InventoryHeaderStockStateService,
		private manualReceiveListHelper: ManualReceiveListHelper,
		private decimalPipe: DecimalPipe
	) {
		super();
	}

	public manualReceiveList: Array<InventoryManualReceieveViewModel> = [];
	public stockName: string;
	public stockSelected: InventoryMasterStockOverviewViewModel;
	public filterConfig: Array<IFilterConfig> = [];
	public columns: Array<any> = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	private _triggerSearch$: Subject<void> = new Subject();

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public resetBtnFilter = { value: false };
	public filtersComboList$: Observable<Array<IFiltersComboConfig>> = timer(0).pipe(
		switchMap(() => this.manualReceiveListHelper.getComboFilter())
	);
	public filterConfigSearch: Array<IFilterConfig> = [];
	public stockOverviewLoaded: boolean = false;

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
		this.subscribeManualReceieveList();
		this.setFilterConfigSearch();
		this.setTableConfig();
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, PAGE_LOAD_DELAY);
	}

	private subscribeManualReceieveList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this.inventoryManualWrapperServices.getInventorManualReceieveList(this.pageConfig).pipe(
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
							this.isLoading = false;
							this.cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.manualReceiveList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	public setTableConfig(): void {
		this.columns = this.manualReceiveListHelper.getTableColumnHeaders(this.idTemplate, this.actionTemplate);
	}

	public setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory_manual_receieve", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`
				},
				{
					label: this.translocoService.selectTranslate("inventory_manual_receieve", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/list`
				}
			]
		});
	}

	public setFilterConfigSearch(): void {
		this.filterConfigSearch = this.manualReceiveListHelper.getFilterConfigSearch();
	}

	public handleComboFilters(filtersData: any) {
		if (filtersData.dateRange) {
			this.pageConfig.start_date = {
				type: "range",
				date_from: filtersData.dateRange?.begin ? formatLocalDateTime(filtersData.dateRange?.begin, "DD-MM-YYYY") : "",
				date_to: filtersData.dateRange?.end ? formatLocalDateTime(filtersData.dateRange?.end, "DD-MM-YYYY") : ""
			};
		} else {
			delete this.pageConfig.start_date;
		}

		this.pageConfig.manual_receive_type = filtersData.checkboxSearch
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this.pageConfig.stock_detail = this.stockSelected?.id;
		this.pageConfig.page_no = 1;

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
		delete this.pageConfig.start_date;

		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			stock_overview: this.stockSelected.id ?? null
		};
	}

	public receiveAdded() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/create`]);
	}

	public onView(row: InventoryManualReceieveViewModel) {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/view/${row.id}`]);
	}

	private formatCurrency(value: number): string {
		const formattedValue = this.decimalPipe.transform(value, "1.2-2");
		return formattedValue ? `${formattedValue}.-` : "";
	}
}
