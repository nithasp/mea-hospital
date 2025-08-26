import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import {
  InventoryTransferStockInRejectHistoryViewModel,
	InventoryTransferStockRequestItemsViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { DispatchStatusEnum, FullfillmentStatusEnum, InventoryPriorityEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryTransferStockOutWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-out-wrapper.service";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { finalize, of } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TransferStockOutRejectHistoryComponent } from "../transfer-stock-out-reject-history/transfer-stock-out-reject-history.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";

@Component({
	selector: "app-transfer-stock-out-view",
	templateUrl: "./transfer-stock-out-view.component.html",
	styleUrls: ["./transfer-stock-out-view.component.scss"]
})
export class TransferStockOutViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
  @ViewChild("status") statusTemplate!: TemplateRef<any>;
  @ViewChild("rejectHistoryLog") rejectHistoryLogComponent: TransferStockOutRejectHistoryComponent;

	public isLoading: boolean = true;
	public trStockOutDetails: InventoryTransferStockViewModel = new InventoryTransferStockViewModel();
	public statusEnum = StatusEnum;
	public trStatusEnum = TRStatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public fullfillmentStatusEnum = FullfillmentStatusEnum;
  public dispatchStatus = DispatchStatusEnum;
  public trStockOutId: number;

	public transferRequestItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public transferRequestItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

	public dispatchItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public dispatchItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

  public statusColor: Map<DispatchStatusEnum, StatusEnum> = new Map<DispatchStatusEnum, StatusEnum>([
		[DispatchStatusEnum.DISPATCH, StatusEnum.cyan],
		[DispatchStatusEnum.REJECT, StatusEnum.error],
		[DispatchStatusEnum.COMPLETE, StatusEnum.cyan],
		[DispatchStatusEnum.CANCELED, StatusEnum.error]
	]);

	constructor(
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private breadcrumbV2: BreadcrumbV2Helper,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private headerStockStateService: InventoryHeaderStockStateService,
		private transferStockOutWrapperServices: InventoryTransferStockOutWrapperServices
	) {
		super();
	}

	ngOnInit() {
		this.trStockOutId = this.activatedRoute.snapshot.params["trStockOutId"];
		this.getTransferStockOutListById();
    this.cancelDispatchLog();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTransferRequestTableConfig();
			this.setReceivingTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getTransferStockOutListById() {
		if (!this.trStockOutId) return;

		this.transferStockOutWrapperServices
			.getTransferStockOutListById(Number(this.trStockOutId))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.trStockOutDetails = response;
					this.transferRequestItemList = response.transfer_request_items ?? [];
					this.dispatchItemList = response.transfer_request_items ?? [];
				},
				error: err => {
					this.routeToBack();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public openCancelDispatchLogDialog() {
    this.rejectHistoryLogComponent.toggleDrawer();
  }

  public cancelDispatchLog(){
		if (!this.trStockOutId) return;
    this.transferStockOutWrapperServices.cancelDispatchLog(this.trStockOutId).pipe(this.pickFirstOrUntil())
    .subscribe({
      next: res => {
        this.rejectHistoryLogComponent.historyLogList = this.formateHistoryLogs(res);
      }
    })
  }

  private formateHistoryLogs(historyItemLogs: InventoryTransferStockInRejectHistoryViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		historyItemLogs.forEach((element: InventoryTransferStockInRejectHistoryViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "-"}`,
				columns: [
					{
						name: "",
						value: [element]
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}

	public routeToBack() {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}/${InventoryTransferListTypeEnum.ONGOING}`
		]);
	}

	private setTransferRequestTableConfig() {
		this.transferRequestItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "240px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_item_info", "inventory_type", "name"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_item_info", "category", "category_name"],
				fieldId: "category",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["dispatch_qty"],
				fieldId: "dispatch_qty",
				width: "120px"
			}
		];
	}

	private setReceivingTableConfig() {
		this.dispatchItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "240px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_item_info", "inventory_type", "name"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockOut"),
        valueFieldPath: ["inventory_item_info", "category", "category_name"],
				fieldId: "category",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryTransferStockOut"),
        valueFieldPath: ["batch_nos"],
				fieldId: "batch_no",
				width: "120px",
        formatter(rowData: any, colDef: any) {
          return rowData.batch_nos?.[0]?.batch_no ?? '-';
        }
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["dispatch_qty"],
				fieldId: "dispatch_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_date_time", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["dispatch_date"],
				fieldId: "dispatch_date",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryTransferStockOut"),
        valueFieldPath: null,
				fieldId: "status",
				width: "120px",
				cellTemplate: this.statusTemplate
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("transfer_stock_out", {}, "inventoryTransferStockOut"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryTransferStockOut"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("transfer_stock_out", {}, "inventoryTransferStockOut"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`
				},
				{
					label: this.translocoService.selectTranslate("tr_detail", {}, "inventoryTransferStockOut"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}/view`
				}
			]
		});
	}
}
