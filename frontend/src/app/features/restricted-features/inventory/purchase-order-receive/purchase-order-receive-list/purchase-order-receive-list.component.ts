import { Component, OnInit, AfterViewInit, ViewChild, TemplateRef } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { PageEvent } from "@angular/material/paginator";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { TranslocoService } from "@jsverse/transloco";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { BaseComponent } from "@shared/components/base/base.component";
import { InventoryPOReceiveListTypeEnum, InventoryPriorityEnum, POStatusEnum } from "@shared/enums/inventory.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { PurchaseOrderReceiveListHelper } from "./purchase-order-receive-list.helper";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { FilterEnum } from "@shared/enums/filter.enum";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { InventoryPOReceiveViewModel } from "@shared/models/view/inventory-po-receive.view";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import {
	formatLocalDateTime,
	getCurrentDepartment,
	getCurrentNursingStation,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { MatDialog } from "@angular/material/dialog";
import { ScanPOItemDialogComponent } from "../shared/scan-po-item-dialog/scan-po-item-dialog.component";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IInventoryPoReceiveFilters } from "@shared/models/interfaces/filters/IInventoryPoReceiveFilters";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { finalize, forkJoin } from "rxjs";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { Sort } from "@angular/material/sort";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";

@Component({
	selector: "app-purchase-order-receive-list",
	templateUrl: "./purchase-order-receive-list.component.html",
	styleUrl: "./purchase-order-receive-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }, PurchaseOrderReceiveListHelper]
})
export class PurchaseOrderReceiveListComponent extends BaseComponent implements AfterViewInit, OnInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("purchase_order_no") purchaseOrderNoTemplate!: TemplateRef<any>;
	@ViewChild("purchase_request_no") purchaseRequestNoTemplate!: TemplateRef<any>;
	@ViewChild("expect_date") expectDateTemplate!: TemplateRef<any>;
	@ViewChild("payment_type") paymentTypeTemplate!: TemplateRef<any>;
	@ViewChild("po_status") purchaseOrderStatusTemplate!: TemplateRef<any>;
	@ViewChild("po_note") purchaseOrderNoteTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public listingType: InventoryPOReceiveListTypeEnum;
	public statusEnum = StatusEnum;
	public poStatusEnum = POStatusEnum;
	public statusColor: Map<POStatusEnum, StatusEnum> = new Map<POStatusEnum, StatusEnum>([
		[POStatusEnum.SENT_TO_VENDOR, StatusEnum.yellow],
		[POStatusEnum.ARRIVED, StatusEnum.info],
		[POStatusEnum.PARTIAL_RECEIVE, StatusEnum.purple],
		[POStatusEnum.COMPLETE, StatusEnum.cyan],
		[POStatusEnum.CANCELLED, StatusEnum.error]
	]);
	public priorityEnum = InventoryPriorityEnum;
	public pageConfig: IInventoryPoReceiveFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public filterConfig: Array<IFilterConfig> = [];
	public filtersComboList: IFiltersComboConfig[] = [];
	public poReceiveList: Array<InventoryPOReceiveViewModel> = [];
	public poReceivePendingList: Array<any> = [];
	public poReceiveOthersList: Array<any> = [];
	public pendingColumns: ITableColumn<InventoryPOReceiveViewModel>[] = [];
	public otherStatusColumns: ITableColumn<InventoryPOReceiveViewModel>[] = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public isFilterEmpty: boolean = true;
	public isEnumLoading: boolean = false;
	public stockCategoryOptions: any = [
		{
			id: "All",
			value: "All",
			thaiValue: "All"
		}
	];
	public poStatusEnumOption: Array<AutoCompleteOption<EnumV2ViewModel>> = [];
	public poStatusIdsByTab: {
		pendingIds: number[];
		completedIds: number[];
		arrivalIds: number[];
		wrongInvIds: number[];
	} = { pendingIds: [], arrivalIds: [], wrongInvIds: [], completedIds: [] };
	public inputDateRange = new FormControl("");
	public stockOverviewFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		department_uuid: [getCurrentDepartment()],
		station_uuid: [getCurrentNursingStation()],
		stock_type_id: []
	};
	public resetBtnFilter = { value: false };
  public isPopoverVisible = false;
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private purchaseOrderReceiveListHelper: PurchaseOrderReceiveListHelper,
		private inventoryPoReceiveWrapperService: InventoryPoReceiveWrapperServices,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private headerStockStateService: InventoryHeaderStockStateService,
		public dialog: MatDialog
	) {
		super();
		//this.setFilterConfigSearch();
	}

	ngOnInit(): void {
		this.listingType = this.activatedRoute.snapshot.data["listingType"];
		this.getEnumData();
	}

	public getEnumData() {
		this.isEnumLoading = true;

		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_PO_STATUS })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: poStatusResp => {
					this.poStatusEnumOption = poStatusResp ?? [];
					this.poStatusIdsByTab.pendingIds = this.poStatusEnumOption
						.filter(_x => _x.value === this.poStatusEnum.SENT_TO_VENDOR)
						.map(_y => _y.id);
					this.poStatusIdsByTab.arrivalIds = this.poStatusEnumOption
						.filter(_x => _x.value === this.poStatusEnum.ARRIVED || _x.value === this.poStatusEnum.PARTIAL_RECEIVE)
						.map(_y => _y.id);
					this.poStatusIdsByTab.wrongInvIds = this.poStatusEnumOption
						.filter(
							_x =>
								_x.value === this.poStatusEnum.ARRIVED ||
								_x.value === this.poStatusEnum.PARTIAL_RECEIVE ||
								_x.value === this.poStatusEnum.COMPLETE
						)
						.map(_y => _y.id);
					this.poStatusIdsByTab.completedIds = this.poStatusEnumOption
						.filter(_x => _x.value === this.poStatusEnum.COMPLETE || _x.value === this.poStatusEnum.CANCELLED)
						.map(_y => _y.id);
					switch (this.listingType) {
						case InventoryPOReceiveListTypeEnum.ARRIVE:
							this.pageConfig.wrong_inv = false;
							this.pageConfig.po_status = this.poStatusIdsByTab?.arrivalIds;
							break;
						case InventoryPOReceiveListTypeEnum.WRONG_INV:
							this.pageConfig.wrong_inv = true;
							this.pageConfig.po_status = this.poStatusIdsByTab?.wrongInvIds;
							break;
						case InventoryPOReceiveListTypeEnum.COMPLETE:
							this.pageConfig.wrong_inv = false;
							this.pageConfig.po_status = this.poStatusIdsByTab?.completedIds;
							break;
						default:
							this.pageConfig.wrong_inv = false;
							this.pageConfig.po_status = this.poStatusIdsByTab?.pendingIds;
							break;
					}
					this.loadPolistItems();
				}
			});
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setComboFilterConfig();
			this.setFilterConfigSearch();
		}, TABLE_LOAD_DELAY);
	}

	public setTableConfig(): void {
		this.pendingColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_no"],
				fieldId: "po_no",
				width: "120px",
				cellTemplate: this.purchaseOrderNoTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_type", "name"],
				fieldId: "po_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["purchase_request_no"],
				fieldId: "purchase_request_no",
				width: "150px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id_name", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["vendor", "vendor_name"],
				fieldId: "vendor",
				width: "220px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_date"],
				fieldId: "po_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("expect_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["expected_date"],
				fieldId: "expected_date",
				width: "120px",
				cellTemplate: this.expectDateTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("budget_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["budget_type"],
				fieldId: "budget_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["payment_type_data"],
				fieldId: "payment_type_data",
				width: "160px",
				cellTemplate: this.paymentTypeTemplate,
				sortable: true,
				clickable: true,
				show: false,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("total_amount", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["grand_total"],
				fieldId: "grand_total",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_status", "name"],
				fieldId: "po_status",
				width: "180px",
				cellTemplate: this.purchaseOrderStatusTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: false,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("created_by", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by_name",
				width: "160px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_note", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_note"],
				fieldId: "po_note",
				width: "160px",
				cellTemplate: this.purchaseOrderNoteTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "action",
				width: "150px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				show: true,
				disabled: true
			}
		];

		this.otherStatusColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_no"],
				fieldId: "po_no",
				width: "120px",
				cellTemplate: this.purchaseOrderNoTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_type", "name"],
				fieldId: "po_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["purchase_request_no"],
				fieldId: "purchase_request_no",
				width: "150px",
				cellTemplate: this.purchaseRequestNoTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id_name", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["vendor", "vendor_name"],
				fieldId: "vendor",
				width: "220px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_date"],
				fieldId: "purchase_order_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("expect_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["expected_date"],
				fieldId: "expected_date",
				width: "120px",
				cellTemplate: this.expectDateTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("arrive_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["arrived_date"],
				fieldId: "arrived_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["receive_no"],
				fieldId: "receive_no",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("budget_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["budget_type"],
				fieldId: "budget_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["payment_type_data"],
				fieldId: "payment_type_data",
				width: "160px",
				cellTemplate: this.paymentTypeTemplate,
				sortable: true,
				clickable: true,
				show: false,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("total_amount", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["grand_total"],
				fieldId: "grand_total",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_status", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_status", "name"],
				fieldId: "po_status",
				width: "180px",
				cellTemplate: this.purchaseOrderStatusTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: false,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("created_by", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by_name",
				width: "160px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_note", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["po_note"],
				fieldId: "po_note",
				width: "160px",
				cellTemplate: this.purchaseOrderNoteTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "action",
				width: "150px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				show: true,
				disabled: true
			}
		];
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPolistItems();
	}
	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPolistItems();
	}

	public setComboFilterConfig() {
		if (this.listingType === InventoryPOReceiveListTypeEnum.PENDING) {
			this.filtersComboList = [
				this.purchaseOrderReceiveListHelper.poTypeFilter,
				this.purchaseOrderReceiveListHelper.priorityFilter,
				this.purchaseOrderReceiveListHelper.createdByFilter
			];
		} else {
			this.filtersComboList = [
				this.purchaseOrderReceiveListHelper.dateFilter,
				this.purchaseOrderReceiveListHelper.receiveTypeFilter,
				this.purchaseOrderReceiveListHelper.poTypeFilter,
				this.purchaseOrderReceiveListHelper.priorityFilter,
				this.purchaseOrderReceiveListHelper.poStatusFilter,
				this.purchaseOrderReceiveListHelper.createdByFilter
			];
		}
	}

	public setFilterConfigSearch(): void {
		//"search_in": "po_no,pr_no,receive_no,item_id,item_name,vendor_id,vendor_name",

		const searchInItems = [
			{
				id: "po_no",
				displayValue$: this.translocoService.selectTranslate("po_no", {}, "inventoryPurchaseOrderReceive"),
				value: "po_no"
			},
			{
				id: "pr_no",
				displayValue$: this.translocoService.selectTranslate("pr_no", {}, "inventoryPurchaseOrderReceive"),
				value: "pr_no"
			},
			{
				id: "receive_no",
				displayValue$: this.translocoService.selectTranslate("receive_no", {}, "inventoryPurchaseOrderReceive"),
				value: "receive_no"
			},
			{
				id: "item_id",
				displayValue$: this.translocoService.selectTranslate("item_id", {}, "inventoryPurchaseOrderReceive"),
				value: "item_id"
			},
			{
				id: "item_name",
				displayValue$: this.translocoService.selectTranslate("item_name", {}, "inventoryPurchaseOrderReceive"),
				value: "item_name"
			},
			{
				id: "vendor_id",
				displayValue$: this.translocoService.selectTranslate("vendor_id", {}, "inventoryPurchaseOrderReceive"),
				value: "vendor_id"
			},
			{
				id: "vendor_name",
				displayValue$: this.translocoService.selectTranslate("vendor_name", {}, "inventoryPurchaseOrderReceive"),
				value: "vendor_name"
			}
		];

		if (this.listingType === InventoryPOReceiveListTypeEnum.PENDING) {
			const toRemoveItemIndex = searchInItems.findIndex(item => item.id === "receive_no");
			searchInItems.splice(toRemoveItemIndex, 1);
		}
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: searchInItems,
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}
	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		switch (this.listingType) {
			case InventoryPOReceiveListTypeEnum.ARRIVE:
				this.pageConfig.wrong_inv = false;
				this.pageConfig.po_status = this.poStatusIdsByTab?.arrivalIds;
				break;
			case InventoryPOReceiveListTypeEnum.WRONG_INV:
				this.pageConfig.wrong_inv = true;
				this.pageConfig.po_status = this.poStatusIdsByTab?.wrongInvIds;
				break;
			case InventoryPOReceiveListTypeEnum.COMPLETE:
				this.pageConfig.wrong_inv = false;
				this.pageConfig.po_status = this.poStatusIdsByTab?.completedIds;
				break;
			default:
				this.pageConfig.wrong_inv = false;
				this.pageConfig.po_status = this.poStatusIdsByTab?.pendingIds;
				break;
		}
	}

	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPolistItems();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadPolistItems();
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.receiveDate?.selectedItemId == "exactDate") {
			this.pageConfig.receive_date = {
				type: "exact",
				date: filtersData.receiveDate?.selectedDate
					? formatLocalDateTime(filtersData.receiveDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.receiveDate?.selectedItemId == "dateRange") {
			this.pageConfig.receive_date = {
				type: "range",
				date_from: filtersData.receiveDate?.selectedDateRange
					? formatLocalDateTime(filtersData.receiveDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.receiveDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.receiveDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.receive_date;
		}

		if (filtersData.po_status?.length) {
			const checkedIds = filtersData.po_status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.po_status = checkedIds;
			if (checkedIds.length) {
				this.pageConfig.wrong_inv = this.listingType === InventoryPOReceiveListTypeEnum.WRONG_INV ? true : false;
				this.pageConfig.po_status = checkedIds;
			} else {
				switch (this.listingType) {
					case InventoryPOReceiveListTypeEnum.ARRIVE:
						this.pageConfig.wrong_inv = false;
						this.pageConfig.po_status = this.poStatusIdsByTab?.arrivalIds;
						break;
					case InventoryPOReceiveListTypeEnum.WRONG_INV:
						this.pageConfig.wrong_inv = true;
						this.pageConfig.po_status = this.poStatusIdsByTab?.wrongInvIds;
						break;
					case InventoryPOReceiveListTypeEnum.COMPLETE:
						this.pageConfig.wrong_inv = false;
						this.pageConfig.po_status = this.poStatusIdsByTab?.completedIds;
						break;
					default:
						this.pageConfig.wrong_inv = false;
						this.pageConfig.po_status = this.poStatusIdsByTab?.pendingIds;
						break;
				}
			}
		}
		if (filtersData.po_type?.length) {
			const checkedIds = filtersData.po_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.po_type = checkedIds;
		}
		if (filtersData.receive_type?.length) {
			const checkedIds = filtersData.receive_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.receive_type = checkedIds;
		}
		if (filtersData.priority?.length) {
			const checkedIds = filtersData.priority.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.priority = checkedIds;
		}
		if (filtersData.created_by) {
			if (!Array.isArray(filtersData.created_by)) {
				const slectedIdArr = [filtersData.created_by];
				this.pageConfig.create_by = slectedIdArr;
			} else {
				this.pageConfig.create_by = filtersData.created_by;
			}
		}else{
      delete this.pageConfig.create_by;
    }
    
		removeEmptyOrNullFromObject(this.pageConfig);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("purchase_order_receive", {}, "inventoryPurchaseOrderReceive"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryPurchaseOrderReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("purchase_order_receive", {}, "inventoryPurchaseOrderReceive"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}`
				}
			]
		});
	}

	public routeToPOReceiveView(row: any) {
    if(this.listingType === InventoryPOReceiveListTypeEnum.WRONG_INV){
      this.router.navigate([
        `${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/complete/${row?.id}/view`
      ]);
    }else{
      this.router.navigate([
        `${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/${this.listingType}/${row?.id}/view`
      ]);
    }
	}

	public routeToPOReceiveArrival(row: any) {
		this.inventoryPoReceiveWrapperService
			.updatePoReceiveArrival(row?.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
          const successMsg = this.translocoService.translate("arrived_success_msg", {}, "inventoryPurchaseOrderReceive")
          this.utilityService.showSnackBarCloseLabel(successMsg);
					this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/arrive`]);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public loadPolistItems(filters: any = {}) {
    this.isLoading = true;
		this.inventoryPoReceiveWrapperService
			.getPoReceiveList(this.pageConfig)
			.pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      ).subscribe({
				next: response => {
					const responseContent = (response?.content as any) ?? [];         
					this.poReceiveList = responseContent?.purchase_order_responses?.content
						? responseContent?.purchase_order_responses?.content.map((item: any) => InventoryPOReceiveViewModel.mapFromHttpModel(item))
						: [];         
					this.totalItems = responseContent.total_elements ?? 0;
					this.headerStockStateService.trigerTabItemCountRefresh(true);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public stockNameSelectedChanges(data: any) {
		if (data?.id && data.value !== "All") {
			this.pageConfig.stock_list = [data?.id];
		} else {
			delete this.pageConfig.stock_list;
		}
		this.loadPolistItems();
	}

	public stockOverviewListApi = (filters: IInventoryMasterStockOverviewFilters) => {
		filters.department_uuid = this.stockOverviewFilter.department_uuid;
		filters.station_uuid = this.stockOverviewFilter.station_uuid;
		filters.stock_type_id = this.stockOverviewFilter.stock_type_id;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public selectedDateChanges(event: any) {
		if (event) {
			this.pageConfig.date = {
				type: "range",
				date_from: formatLocalDateTime(event?.begin, DAYJS_DATE_FORMAT),
				date_to: formatLocalDateTime(event?.end, DAYJS_DATE_FORMAT)
			};
		} else {
			delete this.pageConfig.date;
		}
		this.loadPolistItems();
	}

	openPoItemScanDialog() {
		this.dialog
			.open(ScanPOItemDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: po_item_id => {
					if (!po_item_id) return;
					(this.pageConfig.search_in = "po_no"), (this.pageConfig.search_text = po_item_id);
					this.loadPolistItems();
				}
			});
	}
}
