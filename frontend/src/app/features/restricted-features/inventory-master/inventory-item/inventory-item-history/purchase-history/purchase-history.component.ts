import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { formatDateTime, getEndOfYear, getStartOfYear } from "@shared/functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { IInventoryItemPurchaseHistoryFilter } from "@shared/models/interfaces/filters/IInventoryItemPurchaseHistoryFilter";
import { InventoryPurchaseHistoryViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, forkJoin } from "rxjs";

@Component({
	selector: "app-purchase-history",
	templateUrl: "./purchase-history.component.html",
	styleUrl: "./purchase-history.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" }]
})
export class PurchaseHistoryComponent extends BaseComponent implements OnInit {
	@Input() itemId: number;

	public vendorList: AutoCompleteOption<any>[] = [];
	public stockList: AutoCompleteOption<any>[] = [];
	public startDateYear = formatDateTime(getStartOfYear(), DAYJS_DATE_FORMAT);
	public endDateYear = getEndOfYear("", DAYJS_DATE_FORMAT);
	public isLoading: boolean = false;
	public columns: ITableColumn<InventoryPurchaseHistoryViewModel>[] = [];
	public purchaseHistoryList: InventoryPurchaseHistoryViewModel[] = [];
	public totalItems: number;
	public totalOrderQty: number;
	public totalAmountPrice: number;

	public dateRangeFilterControl: FormControl<IDateRange | null> = new FormControl({
		begin: formatDateTime(getStartOfYear(), DATE_PAYLOAD_FORMAT),
		end: getEndOfYear("", DATE_PAYLOAD_FORMAT)
	});

	public vendorIdControl: FormControl<number | null> = new FormControl();
	public stockControl: FormControl<number | null> = new FormControl();

	public pageConfig: IInventoryItemPurchaseHistoryFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
	};

	constructor(
		private inventorymasterInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private pricePipe: PricePipe
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.pageConfig.inventory_item_info_id = this.itemId;
		this.pageConfig.purchase_order_date = {
			type: "range",
			date_from: this.startDateYear,
			date_to: this.endDateYear
		};
		this.getFiltersDataForItem(this.itemId);
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPurchaseHistoryList();
		}, TABLE_LOAD_DELAY);
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPurchaseHistoryList();
	}

	public getFiltersDataForItem(itemId: number) {
		forkJoin([
			this.inventorymasterInventoryItemService.getVendorDetailsByItemId(itemId),
			this.inventorymasterInventoryItemService.getStockListByItemId(itemId)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([res1, res2]) => {
					this.vendorList = res1;
					this.stockList = res2;
				}
			});
	}

	public vendorSelected(data: AutoCompleteOption<any>) {
		if (data?.id) {
			this.pageConfig.vendor_id = data.id;
		} else {
			delete this.pageConfig.vendor_id;
		}
		this.pageConfig.page_no = 1;
		this.loadPurchaseHistoryList();
	}

	public stockSelected(data: AutoCompleteOption<any>) {
		if (data?.id) {
			this.pageConfig.stock_id = data.id;
		} else {
			delete this.pageConfig.stock_id;
		}
		this.pageConfig.page_no = 1;
		this.loadPurchaseHistoryList();
	}

	public dateChanged(data: any) {
		if (data?.begin && data?.end) {
			this.pageConfig.purchase_order_date = {
				type: "range",
				date_from: formatDateTime(data?.begin, DAYJS_DATE_FORMAT),
				date_to: formatDateTime(data?.end, DAYJS_DATE_FORMAT)
			};
			this.pageConfig.page_no = 1;
			this.loadPurchaseHistoryList();
		}
	}

	public loadPurchaseHistoryList() {
		this.isLoading = true;

		this.inventorymasterInventoryItemService
			.getPurchaseHistoryList(this.pageConfig)
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalAmountPrice = response?.total_amount;
					this.totalOrderQty = response?.total_quantity;
					this.purchaseHistoryList = response.listing?.content ?? [];
					this.totalItems = response.listing?.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("po_no", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["po_no"],
				fieldId: "po_no",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("po_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["po_date"],
				fieldId: "po_date",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_no", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["receive_no"],
				fieldId: "receive_no",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date",
				width: "125px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_name_id", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: null,
				fieldId: "vendor_name_id",
				width: "200px",
				hide: false,
				show: true,
				formatter: (rowData: any, colData: any) => {
					return `${rowData?.vendor_name ?? "-"} / ${rowData.vendor_code ?? "-"}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("expire_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["expire_date"],
				fieldId: "expire_date",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["qty"],
				fieldId: "qty",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("free_item", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["free_item"],
				fieldId: "free_item",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_cost", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["item_cost"],
				fieldId: "item_cost",
				width: "100px",
				formatter: (rowData: any, colData: any) => {
					return this.pricePipe.transform(rowData?.item_cost);
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_per_unit", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["price_per_unit"],
				fieldId: "price_per_unit",
				width: "100px",
				formatter: (rowData: any, colData: any) => {
					return this.pricePipe.transform(rowData?.price_per_unit);
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["amount"],
				fieldId: "amount",
				width: "100px",
				formatter: (rowData: any, colData: any) => {
					return this.pricePipe.transform(rowData?.amount);
				}
			}
		];
	}
}
