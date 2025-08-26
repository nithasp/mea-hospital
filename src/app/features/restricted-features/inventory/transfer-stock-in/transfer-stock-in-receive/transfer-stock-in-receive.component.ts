import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	DIALOG_WIDTH,
	MODAL_WIDTH,
	PAGE_SIZE_SM,
	TABLE_LOAD_DELAY,
	TEXT_AREA_MAX_CHARS
} from "@shared/constants/utility";
import {
	InventoryTransferStockRequestItemsViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, of } from "rxjs";
import { TransferStockInRejectHistoryComponent } from "../transfer-stock-in-reject-history/transfer-stock-in-reject-history.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { FullfillmentStatusEnum, InventoryPriorityEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Component({
	selector: "app-transfer-stock-in-receive",
	templateUrl: "./transfer-stock-in-receive.component.html",
	styleUrl: "./transfer-stock-in-receive.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInReceiveComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("action") actionTemplate!: TemplateRef<any>;

	public isLoading: boolean = true;
  public isReceiveLoading: boolean = false;
	public trStockInDetails: InventoryTransferStockViewModel = new InventoryTransferStockViewModel();

	public receivedItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public receivedItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

	public receivingItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public receivingItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

	public statusEnum = StatusEnum;
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowSelected: Array<InventoryTransferStockViewModel> = [];
	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public receivedNoteControl: FormControl = new FormControl();
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public rejectReasonControl = new FormControl("", Validators.required);

	public trStatusEnum = TRStatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public fullfillmentStatusEnum = FullfillmentStatusEnum;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private transferStockInWrapperServices: InventoryTransferStockInWrapperServices
	) {
		super();
	}

	ngOnInit(): void {
		this.getTransferStockInListById();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setReceivedTableConfig();
			this.setReceivingTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getTransferStockInListById() {
		const trStockInId = this.activatedRoute.snapshot.params["trStockInId"];
		if (!trStockInId) return;

		this.transferStockInWrapperServices
			.getTransferStockInListById(Number(trStockInId))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.trStockInDetails = response;
					this.receivedItemList = [];
					this.receivingItemList = [];
					this.rowSelection.clear();
					response.transfer_request_items.forEach(eachItem => {
						if (eachItem.is_dispatched) {
							this.receivedItemList.push(eachItem);
						} else if (eachItem.is_completed) {
							this.receivingItemList.push(eachItem);
						}
					});
				},
				error: err => {
					this.routeToBack();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public routeToBack() {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/${InventoryTransferListTypeEnum.ONGOING}`
		]);
	}

	// public calculateDisplayTRItems() {
	// 	const start = this.transferRequestItemConfig.page_size! * (this.transferRequestItemConfig.page_no! - 1);
	// 	const end = this.transferRequestItemConfig.page_size! * this.transferRequestItemConfig.page_no!;
	// 	this.displayTRItemList = this.transferRequestItemList.slice(start, end);
	// }


	public get isReceiveRejectHide(): boolean {
		return (
			this.trStockInDetails.tr_status?.name != this.trStatusEnum.PENDING_RECEIVE ||
      !this.receivedItemList.length
		);
	}

	public rowSelectionChanged(data: any) {
		this.rowSelection.clear();
		this.rowSelection.select(...data);
	}

	public submitReceive() {
		let payload: any = {
			tr_id: this.trStockInDetails.id,
			received_note: this.receivedNoteControl.value ?? "",
			receive_requests: []
		};

		this.rowSelection.selected?.forEach(element => {
			payload.receive_requests.push({
				id: element.id,
				is_received: 1
			});
		});

		this.isReceiveLoading = true;
		this.transferStockInWrapperServices
			.submitTRReceive(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isReceiveLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate(
						"transfer_request_received_successfully",
						{ count: payload.receive_requests?.length },
						"inventoryTransferStockIn"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
          this.receivedNoteControl.reset();
					this.getTransferStockInListById();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	public openRejectHistoryModal() {
		this.matDialog
			.open(TransferStockInRejectHistoryComponent, {
				width: MODAL_WIDTH,
				autoFocus: false,
				data: {
					tr_id: this.trStockInDetails.id
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((result: any) => {});
	}

	public openReceiveRejectAll() {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("confirm_receive_reject", {}, "inventoryTransferStockIn"),
					description: this.translocoService.selectTranslate("reject_all_desc", {}, "inventoryTransferStockIn"),
					icon: "help",
					reasonControl: this.rejectReasonControl,
					deleteActionCallback: () => this.onRejectAllCallback(),
					successMessage: this.translocoService.translate("receive_reject_success_msg", {}, "inventoryTransferStockIn"),
					cancelButtonConfig: {
						cancelBtnText: this.translocoService.translate("receive_reject", {}, "inventoryTransferStockIn"),
						showCancelBtnIcon: true
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					response ? this.routeToBack() : "";
				}
			});
	}

	private onRejectAllCallback() {
		const payload: { tr_id: number; tr_reject_reason: string } = {
			tr_id: this.trStockInDetails.id,
			tr_reject_reason: this.rejectReasonControl.value?.toString() ?? ""
		};
		return this.transferStockInWrapperServices.receiveRejectTR(payload);
	}

	public openReceiveRejectByItem(rowData: InventoryTransferStockRequestItemsViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("confirm_reject_item", {}, "inventoryTransferStockIn"),
					description: this.translocoService.selectTranslate(
						"reject_item_desc",
						{ itemName: rowData.inventory_item_info.item_name },
						"inventoryTransferStockIn"
					),
					icon: "help",
					deleteActionCallback: () => this.onRejectByItemCallback(rowData),
					successMsg: this.translocoService.translate(
						"reject_item_success_msg",
						{ itemName: rowData.inventory_item_info.item_name },
						"inventoryTransferStockIn"
					),
					confirmText: this.translocoService.translate("reject", {}, "inventoryTransferStockIn"),
					confirmIcon: "",
					cancelConfig: {
						haveCancelIcon: false,
						cancelColorbtn: "neutral",
						cancelText: this.translocoService.translate("close", {}, "inventoryTransferStockIn")
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          response ? this.getTransferStockInListById() : "";
        }
			});
	}

	private onRejectByItemCallback(rowData: InventoryTransferStockRequestItemsViewModel) {
    const payload: { tr_req_item_id: number, requested_stock: number } = {
			tr_req_item_id: rowData.id,
      requested_stock: this.trStockInDetails.requested_stock.id
		};
		return this.transferStockInWrapperServices.rejectTRItemById(payload);
	}

	private setReceivedTableConfig() {
		this.receivedItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "240px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "inventory_type", "name"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "category", "category_name"],
				fieldId: "category",
				width: "140px",
				minWidth: "140px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px",
        formatter(rowData: any) {
					return `${rowData.remaining_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "120px",
        formatter(rowData: any) {
					return `${rowData.required_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "dispensing_unit", "unit_english"],
				fieldId: "unit_du",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispatch_qty"],
				fieldId: "receive_qty",
				width: "100px",
        formatter(rowData: any) {
					return `${rowData.dispatch_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstanding_tr_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["outstanding_tr_qty"],
				fieldId: "outstanding_tr_qty",
				width: "140px",
        formatter(rowData: any) {
          const qty = rowData.required_qty - rowData.dispatch_qty;
					return `${qty  ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispatch_date"],
				fieldId: "dispatch_date",
				width: "140px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryTransferStockIn"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10px",
				minWidth: "10px",
				cellTemplate: this.actionTemplate
			}
		];
	}

	private setReceivingTableConfig() {
		this.receivingItemColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "240px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "inventory_type", "name"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "category", "category_name"],
				fieldId: "category",
				width: "160px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px",
        formatter(rowData: any) {
					return `${rowData.remaining_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "120px",
        formatter(rowData: any) {
					return `${rowData.required_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_item_info", "dispensing_unit", "unit_english"],
				fieldId: "unit_du",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["batch_nos"],
				fieldId: "batch",
				width: "100px",
				formatter(rowData: any, colDef: any) {
					return rowData.batch_nos?.[0]?.batch_no ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_exp_date", {}, "inventoryTransferStockIn"),
				valueFieldPath: null,
				fieldId: "mfd_exp_date",
				width: "180px",
				formatter(rowData: any, colDef: any) {
          return `${rowData?.batch_mfg_exp_date?.[0]?.mfd_date ?? '-'} / ${rowData?.batch_mfg_exp_date?.[0]?.exp_date ?? '-'}`;
        }
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispatch_qty"],
				fieldId: "receive_qty",
				width: "100px",
        formatter(rowData: any) {
					return `${rowData.dispatch_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("receiving_no", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["received_no"],
				fieldId: "receiving_no",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("received_date", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["received_date"],
				fieldId: "received_date",
				width: "140px"
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("transfer_stock_in", {}, "inventoryTransferStockIn"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryTransferStockIn"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("transfer_stock_in", {}, "inventoryTransferStockIn"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}`
				},
				{
					label: this.translocoService.selectTranslate("tr_detail", {}, "inventoryTransferStockIn"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/create`
				}
			]
		});
	}
}
