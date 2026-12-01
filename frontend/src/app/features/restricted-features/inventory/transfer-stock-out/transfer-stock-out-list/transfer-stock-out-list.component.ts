import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import {
	formatChipset,
	formatLocalDateTime,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import {
	InventoryTransferStockListViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { TransferStockOutListHelper } from "./transfer-stock-out-list.helper";
import { FullfillmentStatusEnum, InventoryPriorityEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { ActivatedRoute, Router } from "@angular/router";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryTransferStockOutWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-out-wrapper.service";
import { Sort } from "@angular/material/sort";
import { finalize } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
@Component({
	selector: "app-transfer-stock-out-list",
	templateUrl: "./transfer-stock-out-list.component.html",
	styleUrl: "./transfer-stock-out-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockOut" }, TransferStockOutListHelper]
})
export class TransferStockOutListComponent extends BaseComponent implements AfterViewInit, OnInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("transfer_req_no") transferReqNoTemplate!: TemplateRef<any>;
	@ViewChild("inventory_types") inventoryTypeTemplate!: TemplateRef<any>;
	@ViewChild("tr_status") trStatusTemplate!: TemplateRef<any>;
	@ViewChild("fulfillment_status") fulfillmentStatusTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public transferStockOutList: Array<InventoryTransferStockListViewModel> = [];
	public filterConfig: Array<IFilterConfig> = [];
	public columns: ITableColumn<InventoryTransferStockListViewModel>[] = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
	public filtersComboList: IFiltersComboConfig[] = [];
	public trStatusEnum = TRStatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public fullfillmentStatusEnum = FullfillmentStatusEnum;
	public listingTypeEnum = InventoryTransferListTypeEnum;
	public listingType: string;
	public sessionFilterData: IFilterData;
	public listingTileEnum = ListingTileEnum;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as IFiltersComboConfig;
	public pageConfig: IInventoryTransferStockFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		stock_overview: null
	};

	public statusColor: Map<TRStatusEnum, StatusEnum> = new Map<TRStatusEnum, StatusEnum>([
		[TRStatusEnum.TR_SENT, StatusEnum.yellow],
		[TRStatusEnum.PENDING_RECEIVE, StatusEnum.info],
		[TRStatusEnum.PARTIALLY_RECEIVE, StatusEnum.purple],
		[TRStatusEnum.COMPLETE, StatusEnum.cyan],
		[TRStatusEnum.FORCE_COMPLETE, StatusEnum.primary],
		[TRStatusEnum.CANCELLED, StatusEnum.error],
		[TRStatusEnum.TR_REJECT, StatusEnum.error],
		[TRStatusEnum.RECEIVE_REJECT, StatusEnum.error]
	]);

	public iconColorMap: Map<FullfillmentStatusEnum, string> = new Map<FullfillmentStatusEnum, string>([
		[FullfillmentStatusEnum.PARTIALLY_DISPATCH, "text-purple-default"],
		[FullfillmentStatusEnum.DISPATCH, "text-cyan-default"],
		[FullfillmentStatusEnum.COMPLETE, "text-cyan-default"],
		[FullfillmentStatusEnum.REJECT, "text-warn-default"],
		[FullfillmentStatusEnum.CANCELLED, "text-warn-default"]
	]);

	public trStatusEnumOption: Array<AutoCompleteOption<EnumV2ViewModel>> = [];
	public trStatusIdByTab: { onGoingIds: number[]; completedIds: number[] } = { onGoingIds: [], completedIds: [] };
	public selectedStock: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private transferStockOutListHelper: TransferStockOutListHelper,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private transferStockOutWrapperServices: InventoryTransferStockOutWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private headerStockStateService: InventoryHeaderStockStateService
	) {
		super();
		this.setFilterConfigSearch();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.listingType = this.activatedRoute.snapshot.data["listingType"];
		this.getEnumData();

		this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
			if (!res?.id) return;

			this.selectedStock = res ?? ({} as any);
			this.pageConfig.stock_overview = this.selectedStock.id;
			this.loadTransferStockOutList();
		});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getEnumData() {
		this.isLoading = true;

		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_TRANSFER_REQUEST_STATUS })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: trStatusResp => {
					this.trStatusEnumOption = trStatusResp ?? [];
					this.trStatusIdByTab.onGoingIds = this.trStatusEnumOption
						.filter(
							_x =>
								_x.value === this.trStatusEnum.TR_SENT ||
								_x.value === this.trStatusEnum.PENDING_RECEIVE ||
								_x.value === this.trStatusEnum.PARTIALLY_RECEIVE
						)
						.map(_y => _y.id);
					this.trStatusIdByTab.completedIds = this.trStatusEnumOption
						.filter(
							_x =>
								_x.value === this.trStatusEnum.CANCELLED ||
								_x.value === this.trStatusEnum.TR_REJECT ||
								_x.value === this.trStatusEnum.RECEIVE_REJECT ||
								_x.value === this.trStatusEnum.COMPLETE ||
								_x.value === this.trStatusEnum.FORCE_COMPLETE
						)
						.map(_y => _y.id);

					this.pageConfig.tr_status =
						this.listingType === this.listingTypeEnum.ONGOING
							? this.trStatusIdByTab.onGoingIds
							: this.trStatusIdByTab.completedIds;
				}
			});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.INVENTORY_TRANSFER_STOCK_OUT);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadTransferStockOutList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT as string
		);
	}

	public routeToView(rowData: InventoryTransferStockListViewModel) {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}/view/${rowData.transfer_request_id}`
		]);
	}

	public routeToDispatch(rowData: InventoryTransferStockListViewModel) {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}/dispatch/${rowData.transfer_request_id}`
		]);
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadTransferStockOutList();
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadTransferStockOutList();
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			stock_overview: this.pageConfig.stock_overview,
			tr_status:
				this.listingType === this.listingTypeEnum.ONGOING
					? this.trStatusIdByTab.onGoingIds
					: this.trStatusIdByTab.completedIds
		};
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadTransferStockOutList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadTransferStockOutList();
	}

	public formatChipSet(values: string[]) {
		return formatChipset(values ?? []);
	}

	public loadTransferStockOutList() {
		this.isLoading = true;

		this.transferStockOutWrapperServices
			.getTransferStockOutList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.transferStockOutList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.transferStockOutListHelper.dateFilter,
			this.transferStockOutListHelper.requestedFromFilter,
			this.transferStockOutListHelper.trStatusFilter,
			this.transferStockOutListHelper.fulfillmentStatusFilter,
			this.transferStockOutListHelper.priorityFilter
		];
	}

	private setFilterConfigSearch(): void {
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
							id: "transfer_request_no",
							displayValue$: this.translocoService.selectTranslate(
								"transfer_request_no",
								{},
								"inventoryTransferStockOut"
							),
							value: "transfer_request_no"
						},
						{
							id: "item_name",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "inventoryTransferStockOut"),
							value: "item_name"
						},
						{
							id: "item_id",
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "inventoryTransferStockOut"),
							value: "item_id"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("transfer_request_no", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "transfer_request_no",
				width: "120px",
				cellTemplate: this.transferReqNoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "inventory_types",
				width: "180px",
				cellTemplate: this.inventoryTypeTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("requested_date", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["request_date"],
				fieldId: "request_date",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("requested_from", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["request_from"],
				fieldId: "request_from",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("stock_type", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["stock_type"],
				fieldId: "stock_type",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("tr_status", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "tr_status",
				width: "120px",
				cellTemplate: this.trStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("fulfillment_status", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "fulfillment_status",
				width: "150px",
				cellTemplate: this.fulfillmentStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate
			}
		];
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.requested_date?.selectedItemId == "exactDate") {
			this.pageConfig.request_date = {
				type: "exact",
				date: filtersData.requested_date?.selectedDate
					? formatLocalDateTime(filtersData.requested_date?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.requested_date?.selectedItemId == "dateRange") {
			this.pageConfig.request_date = {
				type: "range",
				date_from: filtersData.requested_date?.selectedDateRange
					? formatLocalDateTime(filtersData.requested_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.requested_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.requested_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.request_date;
		}

		if (filtersData.requested_to) {
			this.pageConfig.request_to = filtersData.requested_to;
		} else {
			delete this.pageConfig.request_to;
		}

		if (filtersData.tr_status?.length) {
			const checkedIds = filtersData.tr_status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.tr_status = checkedIds;
			if (checkedIds.length) {
				this.pageConfig.tr_status = checkedIds;
			} else {
				this.pageConfig.tr_status =
					this.listingType === this.listingTypeEnum.ONGOING
						? this.trStatusIdByTab.onGoingIds
						: this.trStatusIdByTab.completedIds;
			}
		}

		if (filtersData.fulfillment_status?.length) {
			const checkedIds = filtersData.fulfillment_status
				.filter((item: any) => item.checked)
				.map((item: any) => item.value);
			this.pageConfig.fulfillment_status = checkedIds;
		}

		if (filtersData.priority?.length) {
			const checkedIds = filtersData.priority.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.priority = checkedIds;
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("tr_stock_out", {}, "inventoryTransferStockOut"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryTransferStockOut"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("tr_stock_out", {}, "inventoryTransferStockOut"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`
				}
			]
		});
	}
}
