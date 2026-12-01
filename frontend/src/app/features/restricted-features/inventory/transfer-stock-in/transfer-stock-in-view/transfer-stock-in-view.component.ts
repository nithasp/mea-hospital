import { finalize, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH, MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FullfillmentStatusEnum, InventoryPriorityEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import {
	InventoryTransferStockRequestItemsViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { TransferStockInRejectHistoryComponent } from "../transfer-stock-in-reject-history/transfer-stock-in-reject-history.component";

@Component({
	selector: "app-transfer-stock-in-view",
	templateUrl: "./transfer-stock-in-view.component.html",
	styleUrl: "./transfer-stock-in-view.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;

	public isLoading: boolean = true;
	public trStockInDetails: InventoryTransferStockViewModel = new InventoryTransferStockViewModel();
	public statusEnum = StatusEnum;
	public displayTRItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public cancelReasonControl = new FormControl("", Validators.required);
	public trStatusEnum = TRStatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public fullfillmentStatusEnum = FullfillmentStatusEnum;

	public transferRequestItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public transferRequestItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

	public receivingItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public receivingItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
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
			this.setTransferRequestTableConfig();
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
					this.transferRequestItemList = response.transfer_request_items ?? [];

					response.transfer_request_items.forEach(eachItem => {
						if (eachItem.is_completed) {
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

	public routeToEdit() {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/edit/${this.trStockInDetails.id}`
		]);
	}

	public get isHideCancel(): boolean {
		return (
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_CREATED ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_SENT ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.PENDING_RECEIVE ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.PARTIALLY_RECEIVE
		);
	}

	public get isEditVisible(): boolean {
		return (
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_CREATED ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_SENT ||
			this.trStockInDetails.fulfilment_status?.name == this.fullfillmentStatusEnum.PENDING
		);
	}

	public get isShowNote(): boolean {
		return (
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.COMPLETE ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.FORCE_COMPLETE
		);
	}

	public openCancelTR() {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("confirm_cancel_tr", {}, "inventoryTransferStockIn"),
					description: this.translocoService.selectTranslate("cancel_tr_desc", {}, "inventoryTransferStockIn"),
					icon: "help",
					reasonControl: this.cancelReasonControl,
					deleteActionCallback: () => this.onCancelTRCallback(),
					successMessage: this.translocoService.translate("cancel_tr_success_msg", {}, "inventoryTransferStockIn"),
					cancelButtonConfig: {
						cancelBtnText: this.translocoService.translate("cancel_tr", {}, "inventoryTransferStockIn"),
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

	private onCancelTRCallback() {
		const payload: { id: number; tr_cancel_reason: string } = {
			id: this.trStockInDetails.id,
			tr_cancel_reason: this.cancelReasonControl.value?.toString() ?? ""
		};
		return this.transferStockInWrapperServices.cancelTransferRequest(payload);
	}

	public openRejectModal() {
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
				width: "100px"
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
				columnLabel: this.translocoService.selectTranslate("remaining_qty_request_to", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["request_to_remaining_qty"],
				fieldId: "remaining_qty_request_to",
				width: "180px",
				formatter(rowData: any) {
					return `${rowData.request_to_remaining_qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstanding_tr_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["outstanding_tr_qty"],
				fieldId: "outstanding_tr_qty",
				width: "140px",
				formatter(rowData: any) {
					const qty = rowData.required_qty - rowData.dispatch_qty;
					return `${qty ?? 0}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("reorder_level_max", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["reorder_stock_level"],
				fieldId: "reorder_level_max",
				width: "160px",
				minWidth: "160px",
				formatter(rowData: any, colDef: any) {
					return `${rowData.reorder_stock_level ?? "-"} / ${rowData.max_stock_level ?? "-"}`;
				}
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
				width: "120px"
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
				width: "100px",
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
					return `${rowData?.batch_mfg_exp_date?.[0]?.mfd_date ?? "-"} / ${
						rowData?.batch_mfg_exp_date?.[0]?.exp_date ?? "-"
					}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: null,
				fieldId: "receive_qty",
				width: "100px",
				formatter(rowData: any) {
					return `${rowData?.dispatch_qty ?? "-"}`;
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
