import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import {
	formatLocalDate,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { finalize, Observable, Subject, switchMap, tap, timer } from "rxjs";
import { IncomingPrListHelper } from "./incoming-pr-list.helper";
import { ActivatedRoute, Router } from "@angular/router";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ProcurementIncomingPrWrapperService } from "@shared/services/local-services/wrapper/procurement-incoming-pr.service";
import { ProcurementIncomingPrListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ProcurementIncomingPrViewModel } from "@shared/models/view/procurement-incoming-pr.view";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { PrStatusEnum } from "@shared/enums/pr-status.enum";
import { IIncomingPrFilter } from "@shared/models/interfaces/filters/IIncomingPrFilter";
import { IIncomingPrListComboFilter } from "@shared/models/interfaces/filters/IIncomingPrListComboFilter";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { toObservable } from "@angular/core/rxjs-interop";
import { InventoryPriorityEnum } from "@shared/enums/inventory.enum";

@Component({
	selector: "app-incoming-pr-list",
	templateUrl: "./incoming-pr-list.component.html",
	styleUrls: ["./incoming-pr-list.component.scss"],
	providers: [IncomingPrListHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncomingPrListComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected filterConfig: WritableSignal<Array<IFilterConfig>> = signal([]);
	protected listingTile: WritableSignal<ListingTileEnum> = signal(
		this._activatedRoute.snapshot.data["listingTileEnum"]
	);
	protected pageFiltersCompactResetFlag: WritableSignal<boolean> = signal(false);
	protected sessionFilterData: WritableSignal<IFilterData | null> = signal(null);
	protected isFilterEmpty: WritableSignal<boolean> = signal(false);
	protected incomingPrStatus: ProcurementIncomingPrListTypeEnum = this._activatedRoute.snapshot.data["listingType"];
	protected columns: WritableSignal<Array<ITableColumn<ProcurementIncomingPrViewModel>>> = signal([]);
	protected incomingPrList: WritableSignal<ProcurementIncomingPrViewModel[]> = signal([]);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected totalItems: WritableSignal<number> = signal(0);
	protected filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() =>
			this._incomingPrListHelper.getComboFilter(this._cdr, this.incomingPrStatus, this.prStatusEnumData())
		)
	);
	protected selectedIncomingPrs: WritableSignal<ProcurementIncomingPrViewModel[]> = signal([]);
	protected prStatusEnumData: WritableSignal<AutoCompleteOption<any>[]> = signal([]);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.PROCUREMENT_INCOMING_PR_LIST);
	protected readonly ProcurementIncomingPrListTypeEnum = ProcurementIncomingPrListTypeEnum;
	protected readonly InventoryPriorityEnum = InventoryPriorityEnum;
	protected readonly PrStatusEnum = PrStatusEnum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PrStatusEnum.PR_SENT]: StatusEnum.danger,
			[PrStatusEnum.PO_GENERATED]: StatusEnum.success,
			[PrStatusEnum.CANCELED]: StatusEnum.red
		})
	);

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: IIncomingPrFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private _cdr: ChangeDetectorRef,
		private _activatedRoute: ActivatedRoute,
		private _utilityService: UtilityService,
		private _incomingPrListHelper: IncomingPrListHelper,
		private _procurementIncomingPrWrapperService: ProcurementIncomingPrWrapperService,
		private _translocoService: TranslocoService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _router: Router,
		private _sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this._pageConfig);
		this._setFilterConfig();
		this._setBreadcrumbV2();
		this._checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeIncomingPrList();
			this._getInitialData();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected handleIsFilterEmpty(data: boolean): void {
		this.isFilterEmpty.set(data);
	}

	protected handleFilters(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected handleComboFilters(filtersData: IIncomingPrListComboFilter): void {
		const inventory_type = filtersData.inventory_type.filter(element => element.checked).map(element => element.value);
		const pr_types = filtersData.pr_type.filter(element => element.checked).map(element => element.value);
		const priority = filtersData.priority.filter(element => element.checked).map(element => element.value);
		const pr_status = (filtersData.pr_status ?? []).filter(element => element.checked).map(element => element.value);

		this._pageConfig.pr_date = filtersData.exact_date
			? {
					type: "exact",
					date: formatLocalDate(filtersData.exact_date, DAYJS_DATE_FORMAT)
			  }
			: filtersData.date_range?.begin
			? {
					type: "range",
					date_from: filtersData.date_range?.begin,
					date_to: filtersData.date_range?.end
			  }
			: undefined;
		this._pageConfig.inventory_types = inventory_type.length ? inventory_type : undefined;
		this._pageConfig.pr_types = pr_types.length ? pr_types : undefined;
		this._pageConfig.priority = priority.length ? priority : undefined;
		this._pageConfig.pr_status = pr_status.length ? pr_status : undefined;
		this._pageConfig.stock_detail = filtersData.stock_id ?? undefined;
		this._pageConfig.cost_center = filtersData.cost_center ?? undefined;

		this._pageConfig.page_no = 1;
		this._triggerSearch$.next();
	}

	protected onRowSelectionChanged(data: ProcurementIncomingPrViewModel[]): void {
		this.selectedIncomingPrs.set(data);
	}

	protected routeToCreatePo(id: number | null = null): void {
		const selectedIds = id
			? id.toString()
			: this.selectedIncomingPrs()
					.map(element => element.id)
					.toString();

		this._router.navigate([`../../create`], {
			relativeTo: this._activatedRoute,
			queryParams: {
				ids: selectedIds
			}
		});
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("incoming_pr", {}, "procurement"),
			items: [
				{
					label: this._translocoService.selectTranslate("procurement", {}, "procurement"),
					url: `/${MAIN_MENU_ROUTES.procurement}`
				},
				{
					label: this._translocoService.selectTranslate("incoming_pr", {}, "procurement"),
					url: `/${MAIN_MENU_ROUTES.procurement}`
				}
			]
		});
	}

	private _checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(this.listingTile());
		if (filterData && filterData.data) {
			this.sessionFilterData.set(filterData.data);
			this.isFilterEmpty.set(filterData.isFilterEmpty);
		}
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _setFilterConfig(): void {
		this.filterConfig.set(this._incomingPrListHelper.getPageFilterCompactConfig(this.incomingPrStatus));
	}

	private _setTableConfig() {
		this.columns.set(this._incomingPrListHelper.getTableColumnHeaders(this.incomingPrStatus));
	}

	private _subscribeIncomingPrList(): void {
		this._triggerSearch$
			.pipe(
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() => {
					const defaultPrStatusPending = () =>
						this.prStatusEnumData()
							.filter(element => element.label === PrStatusEnum.PR_SENT)
							.map(element => element.value as any);
					const defaultPrStatusCompleted = () =>
						this.prStatusEnumData()
							.filter(element => element.label === PrStatusEnum.PO_GENERATED || element.label === PrStatusEnum.CANCELED)
							.map(element => element.value as any);

					this._pageConfig.pr_status =
						this.incomingPrStatus === ProcurementIncomingPrListTypeEnum.PENDING
							? defaultPrStatusPending()
							: this._pageConfig.pr_status
							? this._pageConfig.pr_status
							: defaultPrStatusCompleted();

					return this._procurementIncomingPrWrapperService.getIncomingPrList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						finalize(() => {
							this.isLoading.set(false);
						})
					);
				}),
				this.pickUntil()
			)
			.subscribe({
				next: response => {
					this.incomingPrList.set(response.content ?? []);
					this.totalItems.set(response.total_elements ?? 0);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _getInitialData(): void {
		this._procurementIncomingPrWrapperService.getPrStatusEnum().subscribe({
			next: response => {
				this.prStatusEnumData.set(response);
				this._triggerSearch$.next();
			},
			error: err => {
				this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
			}
		});
	}
}
