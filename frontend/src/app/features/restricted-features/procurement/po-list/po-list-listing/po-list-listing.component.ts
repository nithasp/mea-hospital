import { finalize } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { POStatusEnum } from "@shared/enums/inventory.enum";
import { ProcurementPOListTypeEnum } from "@shared/enums/procurement.enum";
import { formatLocalDateTime, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryPOReceiveViewModel } from "@shared/models/view/inventory-po-receive.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PoSharedService } from "../po-shared.service";

import { POListListingHelper } from "./po-list-listing.helper";

@Component({
	selector: "app-po-list-listing",
	templateUrl: "./po-list-listing.component.html",
	styleUrl: "./po-list-listing.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "procurementPoList" }, POListListingHelper, PricePipe]
})
export class POListListingComponent extends BaseComponent implements AfterViewInit, OnInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("purchase_order_no") purchaseOrderNoTemplate!: TemplateRef<any>;
	@ViewChild("purchase_request_no") purchaseRequestNoTemplate!: TemplateRef<any>;
	@ViewChild("expect_date") expectDateTemplate!: TemplateRef<any>;
	@ViewChild("payment_type") paymentTypeTemplate!: TemplateRef<any>;
	@ViewChild("po_status") purchaseOrderStatusTemplate!: TemplateRef<any>;
	@ViewChild("po_note") purchaseOrderNoteTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public listingType: ProcurementPOListTypeEnum;
	public statusEnum = StatusEnum;
	public poStatusEnum = POStatusEnum;
	public statusColor: Map<POStatusEnum, StatusEnum> = new Map<POStatusEnum, StatusEnum>([
		[POStatusEnum.PO_CREATED, StatusEnum.accent],
		[POStatusEnum.SENT_TO_VENDOR, StatusEnum.yellow],
		[POStatusEnum.ARRIVED, StatusEnum.info],
		[POStatusEnum.PARTIAL_RECEIVE, StatusEnum.purple],
		[POStatusEnum.COMPLETE, StatusEnum.cyan],
		[POStatusEnum.CANCELLED, StatusEnum.error]
	]);
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public filterConfig: Array<IFilterConfig> = [];
	public filtersComboList: IFiltersComboConfig[] = [];
	public poPendingList: Array<any> = [];
	public poCompleteList: Array<any> = [];
	public dataColumns: ITableColumn<InventoryPOReceiveViewModel>[] = [];
	public totalItems: number = 0;
	public isLoading: boolean = false;
	public isFilterEmpty: boolean = true;
	public stockCategoryOptions: any = [
		{
			id: "All",
			value: "All",
			thaiValue: "All"
		}
	];

	public prList: IChipSet[];

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private poListListingHelper: POListListingHelper,
		private inventoryPoReceiveWrapperServices: InventoryPoReceiveWrapperServices,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
		private poSharedEventService: PoSharedService,
		private pricePipe: PricePipe
	) {
		super();
		this.setFilterConfigSearch();
	}

	ngOnInit(): void {
		this.listingType = this.activatedRoute.snapshot.data["listingType"];
		this.loadList();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	private loadList(): void {
		this.isLoading = true;

		this.inventoryPoReceiveWrapperServices
			.getPoReceiveList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (res: any) => {
					const counts = {
						complete: res.content.complete_count,
						pending: res.content.pending_count,
						receive_po_arrived_count: res.content.receive_po_arrived_count,
						receive_po_complete_count: res.content.receive_po_complete_count,
						receive_po_pending_count: res.content.receive_po_pending_count,
						receive_po_wrong_inv_count: res.content.receive_po_wrong_inv_count
					};
					this.poSharedEventService.emitEvent(counts);

					const normalizedContent = Array.isArray(res?.content?.purchase_order_responses?.content)
						? res.content.purchase_order_responses.content
						: [];

					const pendingStatuses = [this.poStatusEnum.PO_CREATED, this.poStatusEnum.SENT_TO_VENDOR];
					const completedStatuses = [
						this.poStatusEnum.COMPLETE,
						this.poStatusEnum.CANCELLED,
						this.poStatusEnum.PARTIAL_RECEIVE
					];
					this.poPendingList = normalizedContent.filter((item: any) => {
						if (this.listingType === ProcurementPOListTypeEnum.PENDING) {
							return pendingStatuses.includes(item?.po_status?.name);
						} else if (this.listingType === ProcurementPOListTypeEnum.COMPLETE) {
							return completedStatuses.includes(item?.po_status?.name);
						}
						return false;
					});

			
					//	this.totalItems = res?.content?.total_elements ?? normalizedContent.length;
					this.totalItems = this.poPendingList.length;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(
						err?.error?.data ?? "An error occurred while loading the list."
					);
				}
			});
	}

	public getPrList(purchaseRequestItems: Array<{ id: number | string; pr_no: string }>) {
		return purchaseRequestItems.map(prItem => ({
			id: prItem.id,
			value: prItem.pr_no
		}));
	}

	public getPaymentList(paymentTypeArray: string[] | null | undefined) {
		if (!paymentTypeArray || !Array.isArray(paymentTypeArray)) {
			return [];
		}

		return paymentTypeArray.map(paymentType => ({
			id: paymentType,
			value: paymentType
		}));
	}

	public setTableConfig(): void {
		const self = this;
		this.dataColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "procurementPoList"),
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
				columnLabel: this.translocoService.selectTranslate("po_no", {}, "procurementPoList"),
				valueFieldPath: ["po_no"],
				fieldId: "purchase_order_no",
				width: "120px",
				cellTemplate: this.purchaseOrderNoTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_type", {}, "procurementPoList"),
				valueFieldPath: ["po_type", "name"],
				fieldId: "purchase_order_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.po_type.name}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_no", {}, "procurementPoList"),
				valueFieldPath: ["purchase_request_items"],
				fieldId: "purchase_request_no",
				width: "150px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: this.listingType === ProcurementPOListTypeEnum.COMPLETE
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id_name", {}, "procurementPoList"),
				valueFieldPath: ["vendor", "vendor_name"],
				fieldId: "vendor",
				width: "220px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.vendor?.vendor_id} / ${rowData.vendor?.vendor_name}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_date", {}, "procurementPoList"),
				valueFieldPath: ["po_date"],
				fieldId: "purchase_order_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false,
				formatter: (rowData: any, colDef?: any) => {
					return `${formatLocalDateTime(rowData.po_date, "DD-MM-YYYY hh:mm")}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("expect_date", {}, "procurementPoList"),
				valueFieldPath: ["expected_date"],
				fieldId: "expect_date",
				width: "120px",
				cellTemplate: this.expectDateTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${formatLocalDateTime(rowData.expected_date, "DD-MM-YYYY hh:mm")}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("arrive_date", {}, "procurementPoList"),
				valueFieldPath: ["arrived_date"],
				fieldId: "arrive_date",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: this.listingType === ProcurementPOListTypeEnum.PENDING,
				formatter: (rowData: any, colDef?: any) => {
					return `${formatLocalDateTime(rowData.arrive_date, "DD-MM-YYYY hh:mm")}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_no", {}, "procurementPoList"),
				valueFieldPath: ["receive_no"],
				fieldId: "receive_no",
				width: "120px",
				sortable: true,
				clickable: true,
				hide: this.listingType === ProcurementPOListTypeEnum.PENDING,
				show: this.listingType === ProcurementPOListTypeEnum.COMPLETE,
				disabled: this.listingType === ProcurementPOListTypeEnum.PENDING
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_date", {}, "procurementPoList"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date",
				width: "120px",
				sortable: true,
				clickable: true,
				hide: this.listingType === ProcurementPOListTypeEnum.PENDING,
				show: this.listingType === ProcurementPOListTypeEnum.COMPLETE,
				disabled: this.listingType === ProcurementPOListTypeEnum.PENDING,
				formatter: (rowData: any, colDef?: any) => {
					return `${formatLocalDateTime(rowData.receive_date, "DD-MM-YYYY hh:mm")}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("budget_type", {}, "procurementPoList"),
				valueFieldPath: ["budget_type"],
				fieldId: "budget_type",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "procurementPoList"),
				valueFieldPath: ["payment_type"],
				fieldId: "payment_type",
				width: "160px",
				cellTemplate: this.paymentTypeTemplate,
				sortable: true,
				clickable: true,
				show: false,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("total_amount", {}, "procurementPoList"),
				valueFieldPath: ["grand_total"],
				fieldId: "total_amount",
				width: "120px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return self.pricePipe.transform(rowData.total_budget);
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_status", {}, "procurementPoList"),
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
				columnLabel: this.translocoService.selectTranslate("created_by", {}, "procurementPoList"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by",
				width: "160px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_note", {}, "procurementPoList"),
				valueFieldPath: ["po_note"],
				fieldId: "po_note",
				width: "100px",
				cellTemplate: this.purchaseOrderNoteTemplate,
				sortable: true,
				clickable: true,
				show: true,
				disabled: true,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "procurementPoList"),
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
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.poListListingHelper.dateFilter,
			this.poListListingHelper.poTypeFilter,
			this.poListListingHelper.inventoryTypeFilter,
			this.poListListingHelper.inventoryCategoryFilter,
			this.poListListingHelper.priorityFilter
		];
		if (this.listingType === ProcurementPOListTypeEnum.PENDING) {
			const index = this.filtersComboList.indexOf(this.poListListingHelper.completeStatusFilter);
			if (index > -1) {
				this.filtersComboList.splice(index, 1);
			}
			this.filtersComboList.push(this.poListListingHelper.pendingStatusFilter);
		} else {
			const index = this.filtersComboList.indexOf(this.poListListingHelper.pendingStatusFilter);
			if (index > -1) {
				this.filtersComboList.splice(index, 1);
			}
			this.filtersComboList.push(this.poListListingHelper.completeStatusFilter);
		}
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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "procurementPoList"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "procurementPoList"),
							value: "item_name"
						},
						{
							id: "vendor_id",
							displayValue$: this.translocoService.selectTranslate("vendor_id", {}, "procurementPoList"),
							value: "vendor_id"
						},
						{
							id: "vendor_name",
							displayValue$: this.translocoService.selectTranslate("vendor_name", {}, "procurementPoList"),
							value: "vendor_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public handleComboFilters(filtersData: any) {
		console.log("filterData 2", filtersData);

		if (filtersData.startDate?.selectedItemId == "exactDate" && !!filtersData.startDate?.selectedDate) {
			this.pageConfig.date = {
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
			this.pageConfig.date = {
				type: "range",
				date_from: filtersData?.startDate?.selectedDateRange?.begin
					? formatLocalDateTime(filtersData?.startDate?.selectedDateRange.begin ?? "", "DD-MM-YYYY")
					: "",
				date_to: filtersData?.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData?.startDate?.selectedDateRange.end ?? "", "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.date;
		}

		this.pageConfig.po_type = filtersData.po_type
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this.pageConfig.inventory_type = filtersData.inventory_type
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this.pageConfig.po_status = filtersData.po_status
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this.pageConfig.po_type = this.pageConfig.po_type?.length ? this.pageConfig.po_type : undefined;
		this.pageConfig.inventory_type = this.pageConfig.inventory_type?.length
			? this.pageConfig.inventory_type
			: undefined;
		this.pageConfig.po_status = this.pageConfig.po_status?.length ? this.pageConfig.po_status : undefined;

		this.pageConfig.category = filtersData?.category;

		this.pageConfig.sub_category = filtersData?.sub_category;

		this.loadList();
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("purchase_order", {}, "procurementPoList"),
			items: [
				{
					label: this.translocoService.selectTranslate("procurement", {}, "procurementPoList"),
					url: `/${MAIN_MENU_ROUTES.procurement}`
				},
				{
					label: this.translocoService.selectTranslate("purchase_order", {}, "procurementPoList"),
					url: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}`
				}
			]
		});
	}

	public onCreateNewPo() {
		this.router.navigate([`../create`], {
			relativeTo: this.activatedRoute
		});
	}

	public routeToPOListView(id: number) {
		this.router.navigate([`../detail`], {
			relativeTo: this.activatedRoute,
			queryParams: {
				ids: id
			}
		});
	}
}
