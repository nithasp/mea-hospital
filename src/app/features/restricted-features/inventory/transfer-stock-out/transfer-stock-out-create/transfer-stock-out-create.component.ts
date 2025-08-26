import { finalize, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { DispatchStatusEnum, InventoryPriorityEnum } from "@shared/enums/inventory.enum";
import { InventoryDispatchPayload } from "@shared/models/payload/inventory-transfer-stock-out.payload";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import {
	InventoryTransferStockInRejectHistoryViewModel,
	InventoryTransferStockRequestItemsViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryTransferStockOutWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-out-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { TransferStockOutRejectHistoryComponent } from "../transfer-stock-out-reject-history/transfer-stock-out-reject-history.component";

@Component({
	selector: "app-transfer-stock-out-create",
	templateUrl: "./transfer-stock-out-create.component.html",
	styleUrls: ["./transfer-stock-out-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockOut" }]
})
export class TransferStockOutCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public selectedItems: InventoryTransferStockRequestItemsViewModel[] = [];
	public statusEnum = StatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public dispatchStatus = DispatchStatusEnum;
	public stockId: number;
	public trId: number;
	public selectedItemsId: number[];
	public dispatchNote = new FormControl<string | null>(null);
	public forceCompleteNote = new FormControl("", Validators.required);
	public cancelReasonControl = new FormControl("", Validators.required);
	public enableForceComplete: boolean;
	public rejectTrButtonDisabled: boolean;
	public isDispatching: boolean = false;

	@ViewChild("status") statusTemplate!: TemplateRef<any>;
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("batchNoTemplate") batchNoTemplate!: TemplateRef<any>;
	@ViewChild("dispatchQtyDuInputTemplate") dispatchQtyDuInputTemplate!: TemplateRef<any>;
	@ViewChild("rejectHistoryLog") rejectHistoryLogComponent: TransferStockOutRejectHistoryComponent;

	public trStockOutDetails: InventoryTransferStockViewModel = new InventoryTransferStockViewModel();

	public transferRequestItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];
	public transferRequestItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];

	public dispatchItemList: Array<InventoryTransferStockRequestItemsViewModel> = [];
	public dispatchItemColumns: ITableColumn<InventoryTransferStockRequestItemsViewModel>[] = [];
	public selectedStock: InventoryMasterStockOverviewViewModel;

	public statusColor: Map<DispatchStatusEnum, StatusEnum> = new Map<DispatchStatusEnum, StatusEnum>([
		[DispatchStatusEnum.DISPATCH, StatusEnum.cyan],
		[DispatchStatusEnum.REJECT, StatusEnum.error],
		[DispatchStatusEnum.COMPLETE, StatusEnum.cyan],
		[DispatchStatusEnum.CANCELED, StatusEnum.error]
	]);

	form: FormGroup;

	constructor(
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private breadcrumbV2: BreadcrumbV2Helper,
		private transferStockOutWrapperServices: InventoryTransferStockOutWrapperServices,
		private utilityService: UtilityService,
		private headerStockStateService: InventoryHeaderStockStateService,
		private _cdr: ChangeDetectorRef
	) {
		super();
		this.form = this.fb.group({
			items: this.fb.array([])
		});
	}

	ngOnInit() {
		this.trId = this.activatedRoute.snapshot.params["trStockOutId"];
		this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
			this.selectedStock = res ?? ({} as any);
			this.stockId = this.selectedStock?.id;
		});
		this.getTransferStockOutListById();
		this.cancelDispatchLog();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTransferRequestTableConfig();
			this.setReceivingTableConfig();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public openCancelDispatchLogDialog() {
		this.rejectHistoryLogComponent.toggleDrawer();
	}

	public printTr(): void {}

	public forceComplete() {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {
					icon: "help",
					iconStatus: "cyan",
					confirmText: this.translocoService.translate("force_complete", {}, "inventoryTransferStockOut"),
					confirmColorBtn: "cyan",
					confirmIcon: "page-last",
					isNote: true,
					cancelConfig: {
						cancelText: this.translocoService.translate("close", {}, "inventoryTransferStockOut")
					},
					description: this.translocoService.selectTranslate(
						"are_you_sure_you_want_to_force_complete_this_transfer_request",
						{},
						"inventoryTransferStockOut"
					),
					reasonControl: this.forceCompleteNote,
					title: this.translocoService.selectTranslate("confirm_force_completion", {}, "inventoryTransferStockOut"),
					deleteActionCallback: () => this.forceCompleteCallBack(),
					successMessage: this.translocoService.translate(
						"force_completion_successfully",
						{},
						"inventoryTransferStockOut"
					)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`]);
					}
					this.forceCompleteNote = new FormControl(null, [Validators.required]);
				}
			});
	}

	public forceCompleteCallBack() {
		const payload = {
			reason: this.forceCompleteNote.value?.toString()!
		};

		return this.transferStockOutWrapperServices.forceCompleteTr(payload, this.trId);
	}

	public rejectTr() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: "help",
					showConfirmIcon: false,
					confirmText: this.translocoService.translate("reject_tr", {}, "inventoryTransferStockOut"),
					description: this.translocoService.selectTranslate(
						"are_you_sure_you_want_to_reject_tr_this_transfer_request",
						{},
						"inventoryTransferStockOut"
					),
					title: this.translocoService.selectTranslate("confirm_reject_tr", {}, "inventoryTransferStockOut"),
					deleteActionCallback: () => this.rejectTrCallback(),
					successMsg: this.translocoService.translate("reject_tr_successfully", {}, "inventoryTransferStockOut")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`]);
					}
				}
			});
	}

	public rejectTrCallback() {
		return this.transferStockOutWrapperServices.rejectTr(this.trId);
	}

	public dispatch() {
		this.isDispatching = true;
		const payload = InventoryDispatchPayload.mapFromData(
			this.itemsArray.getRawValue(),
			this.selectedItemsId,
			this.transferRequestItemList,
			+this.trId
		);
		payload.dispatch_note = this.dispatchNote?.value;
		this.transferStockOutWrapperServices
			.dispatchTransferRequestItems(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isDispatching = false;
				})
			)
			.subscribe({
				next: res => {
					const successMsg = this.translocoService.translate("dispatch_msg", {}, "inventoryTransferStockOut");
					this.utilityService.showSnackBarCloseLabel(successMsg);
					this.selectedItems = [];
					this.selectedItemsId = [];
					this.dispatchNote.reset();
					this.getTransferStockOutListById();
				},
				error: err => {
					return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public cancelDispatch(id: number) {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {
					icon: "decline-status",
					showConfirmIcon: false,
					confirmColorBtn: "primary",
					confirmText: this.translocoService.translate("confirm", {}, "inventoryTransferStockOut"),
					isNote: true,
					cancelConfig: {
						cancelText: this.translocoService.translate("close", {}, "inventoryTransferStockOut")
					},
					description: this.translocoService.selectTranslate(
						"are_you_sure_you_want_to_cancel_this_dispatch_order",
						{},
						"inventoryTransferStockOut"
					),
					reasonControl: this.cancelReasonControl,
					title: this.translocoService.selectTranslate(
						"confirm_dispatch_cancellation",
						{},
						"inventoryTransferStockOut"
					),
					deleteActionCallback: () => this.onCancelDispatchCallback(id),
					successMessage: this.translocoService.translate(
						"dispatch_cancellation_successfully",
						{},
						"inventoryTransferStockOut"
					)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.getTransferStockOutListById();
						this.cancelDispatchLog();
					}
					this.cancelReasonControl = new FormControl(null, [Validators.required]);
				}
			});
	}

	public onCancelDispatchCallback(id: number) {
		const payload = {
			tr_cancel_reason: this.cancelReasonControl.value?.toString()!,
			id: id
		};

		return this.transferStockOutWrapperServices.cancelDispatchItem(payload, this.trId);
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`]);
	}

	public rowSelectionChanged(data: InventoryTransferStockRequestItemsViewModel[]): void {
		this.selectedItems = data;
		this.selectedItemsId = data.map(item => item?.id);
	}

	get itemsArray(): FormArray {
		return this.form.get("items") as FormArray;
	}

	public getFormControl(index: number, controlName: string): FormControl {
		return this.itemsArray.at(index).get(controlName) as FormControl;
	}

	public addItem() {
		const newItem = this.fb.group({
			number: [null, [Validators.required]],
			batchName: [[]],
			quantity: [null, [Validators.required]],
			autocompleteArray: [[], [Validators.required]]
		});

		this.itemsArray.push(newItem);
	}

	protected rowSelectionFormatter: ITableRowSelectionFormatter = {
		disabled: (rowData: any, index?: number) => {
			return (
				!this.itemsArray.at(index!).get("quantity")?.value ||
				!this.itemsArray.at(index!).get("number")?.value ||
				!this.itemsArray.at(index!).get("quantity")?.valid ||
				!this.itemsArray.at(index!).get("number")?.valid
			);
		}
	};

	public setAutocompleteOptions(index: number, options: AutoCompleteOption<any>[]) {
		const control = this.itemsArray.at(index).get("autocompleteArray") as FormControl;
		control.setValue(options);
	}

	public batchSelected(data: Array<AutoCompleteOption<any>>, index: number) {
		this.itemsArray.at(index).get("batchName")?.setValue(data);
		const totalRemainingQty = data.reduce((sum, item) => sum + (item.data?.remaining_item_qty || 0), 0);
		const quantity = this.itemsArray.at(index).get("quantity")!.value;
		console.log("quantity", quantity);

		if (totalRemainingQty < quantity) {
			this.itemsArray.at(index).get("number")!.setErrors({ insufficientQuantity: true });
		} else {
			this.itemsArray.at(index).get("number")!.setErrors(null);
			this.itemsArray.at(index).get("number")?.setValidators([Validators.required]);
			this.itemsArray.at(index).get("number")?.updateValueAndValidity();
		}
	}

	public dispatchQuantityChanged(value: number, index: number) {
		if (+value && +value > this.transferRequestItemList[index]?.required_qty) {
			this.itemsArray.at(index).get("quantity")?.setErrors({ custom: true });
		} else if (+value) {
			this.itemsArray.at(index).get("quantity")?.setErrors(null);
			this.loadBatchData(index);
		} else {
			this.itemsArray.at(index).get("autocompleteArray")?.setValue([]);
		}
	}

	public updateAutocompleteOptions(index: number, options: Array<AutoCompleteOption<any>>) {
		const autocompleteControl = this.itemsArray.at(index).get("autocompleteArray") as FormControl;
		autocompleteControl.setValue(options);
	}

	public loadBatchData(index: number) {
		const filters = {
			inventory_id: this.transferRequestItemList[index]?.inventory_item_info?.id,
			stock_id: this.trStockOutDetails.request_to?.id,
			inventory_type_id: this.transferRequestItemList[index]?.inventory_type?.id,
			dispatch_qty: this.itemsArray.at(index).get("quantity")?.value
		};

		this.transferStockOutWrapperServices
			.getAutoBatchSelection(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.updateAutocompleteOptions(index, response);
					this.itemsArray.at(index).get("number")?.setValue(null);

					const batchNameResponse = response.length === 0 ? [] : response.filter(item => item?.data?.is_selected === 1);

					this.itemsArray
						.at(index)
						.get("batchName")
						?.setValue(batchNameResponse.length > 0 ? batchNameResponse : [response[0]]);

					if (response.length > 0) {
						const selectedItems = response.filter(item => item?.data?.is_selected === 1).map(item => item.id);
						const idArray = selectedItems.length > 0 ? selectedItems : [response[0].id];
						this.itemsArray.at(index).get("number")?.setValue(idArray);
					}
				},
				error: err => {
					this.itemsArray.at(index).get("number")?.setValue(null);
					this.itemsArray.at(index).get("autocompleteArray")?.setValue([]);
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public getTransferStockOutListById() {
		if (!this.trId) return;
		this.isLoading = true;
		this.transferStockOutWrapperServices
			.getTransferStockOutListById(Number(this.trId))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.form = this.fb.group({
						items: this.fb.array([])
					});
					this.trStockOutDetails = response;
					this.transferRequestItemList =
						response?.transfer_request_items.filter(
							item => !item?.is_dispatched && !item?.is_completed && !item?.is_canceled
						) ?? [];
					this.transferRequestItemList.forEach(item => {
						this.addItem();
					});
					this.dispatchItemList =
						response?.transfer_request_items?.filter(
							item => !!item?.is_dispatched || !!item?.is_canceled || !!item?.is_completed
						) ?? [];
					this.enableForceComplete = response.transfer_request_items.some(
						item => (item?.is_rejected || item?.is_canceled || item?.is_completed) && !item?.is_dispatched
					);
					this.rejectTrButtonDisabled = response.transfer_request_items.some(
						item => item?.is_dispatched || item?.is_completed
					);
				},
				error: err => {
					this.routeToBack();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public cancelDispatchLog() {
		this.transferStockOutWrapperServices
			.cancelDispatchLog(this.trId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.rejectHistoryLogComponent.historyLogList = this.formateHistoryLogs(res);
				}
			});
	}

	private formateHistoryLogs(
		historyItemLogs: InventoryTransferStockInRejectHistoryViewModel[] = []
	): Array<HistoryLogList> {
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
				valueFieldPath: ["inventory_item_info", "remaining_qty"],
				fieldId: "location",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty_du", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["request_to_remaining_qty"],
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
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryTransferStockOut"),
				fieldId: "batch_no",
				width: "120px",
				class: "border-l-8 border-l-accent-200",
				cellTemplate: this.batchNoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "dispatch_qty_du",
				width: "120px",
				cellTemplate: this.dispatchQtyDuInputTemplate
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
					return rowData.batch_nos?.[0]?.batch_no ?? "-";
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
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}/create`
				}
			]
		});
	}
}
