import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	MODAL_HEIGHT_LG,
	MODAL_WIDTH_MD,
	TABLE_LOAD_DELAY,
	TEXT_AREA_MAX_CHARS
} from "@shared/constants/utility";
import { InventoryTransferListTypeEnum, StockTypeEnum } from "@shared/enums/inventory-master.enum";
import {
	InventoryTransferStockInForm,
	InventoryTransferStockInFormModel,
	TransferRequestItemForm,
	TransferRequestItemFormModel
} from "@shared/models/forms/inventory-transfer-stock-in.form";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { InventoryTransferStockViewModel } from "@shared/models/view/inventory-transfer-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { finalize, forkJoin, of } from "rxjs";
import { TransferStockInFavoriteListComponent } from "../transfer-stock-in-favorite-list/transfer-stock-in-favorite-list.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { FullfillmentStatusEnum, InventoryPriorityEnum, TRStatusEnum } from "@shared/enums/inventory.enum";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import {
	InventoryTransferStockInPayload,
	InventoryTransferStockInRequestItemsPayload
} from "@shared/models/payload/inventory-transfer-stock-in.payload";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-transfer-stock-in-create",
	templateUrl: "./transfer-stock-in-create.component.html",
	styleUrl: "./transfer-stock-in-create.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("required_qty") reqQtyTemplate!: TemplateRef<any>;
	@ViewChild("delete_row") deleteTemplate!: TemplateRef<any>;
	@ViewChild("requestTo") requestToDropDown: SelectComponent;

	public isLoading: boolean = true;
	public isEnumLoading: boolean = false;
  public isSendTRLoading: boolean = false;
	public transferStockInForm: FormGroup<InventoryTransferStockInForm>;
	public selectedStock: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public trStockInDetails: InventoryTransferStockViewModel = new InventoryTransferStockViewModel();
	public columns: ITableColumn<InventoryMasterInventoryItemViewModel>[] = [];
	public isEditMode: boolean = false;

	public stockTypeOptions: IRadio[] = [];
	public priorityOptions: IRadio[] = [];
	public requestToFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1
	};
	public itemNameFilter: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name",
		stock_overview: null,
		request_to_stock: null
	};
	public stockTypeEnumOption: Array<AutoCompleteOption<EnumV2ViewModel>> = [];
	public priorityEnumOption: Array<AutoCompleteOption<EnumV2ViewModel>> = [];
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public excludedItems: Array<number> = [];
	public cancelReasonControl = new FormControl("", Validators.required);
	public trStatusEnum = TRStatusEnum;
	public inventoryPriorityEnum = InventoryPriorityEnum;
	public fullfillmentStatusEnum = FullfillmentStatusEnum;
  public statusEnum = StatusEnum;
  
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private headerStockStateService: InventoryHeaderStockStateService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private inventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private transferStockInWrapperServices: InventoryTransferStockInWrapperServices
	) {
		super();
	}

	ngOnInit(): void {
		this.isEditMode = this.router.url.includes("edit") && this.activatedRoute.snapshot.params["trStockInId"];
		this.transferStockInForm = this.fb.group(new InventoryTransferStockInForm());
		this.getEnumData();
		this.isEditMode ? this.getTransferStockInListById() : (this.isLoading = false);

		this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
			if (!res?.id) return;

			this.selectedStock = res ?? ({} as any);
			this.itemNameFilter.stock_overview = this.selectedStock.id;

			this.transferStockInForm.controls.requested_stock.setValue(this.selectedStock.id);
			this.transferStockInForm.controls.department_uuid.setValue(this.selectedStock.department_uuid);

			if (this.selectedStock?.stock_type?.name === StockTypeEnum.CONSUME) {
				this.stockTypeOptions[1].isDisabled = true;
			}
		});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public routeToBack() {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}/${InventoryTransferListTypeEnum.ONGOING}`
		]);
	}

	public requestToListApi = (filters: IInventoryMasterStockOverviewFilters) => {
		filters.stock_type_id = this.requestToFilter.stock_type_id;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public itemNameListApi = (filters: IInventoryMasterInventoryItemFilters) => {
		filters.stock_overview = this.itemNameFilter.stock_overview;
		filters.request_to_stock = this.itemNameFilter.request_to_stock;
		return this.inventoryItemWrapperServices.getInventoryItemListAutocomplete(this.itemNameFilter);
	};

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_PRIORITY })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: ([stockTypes, priorityTypes]) => {
					this.stockTypeEnumOption = stockTypes ?? [];
					this.priorityEnumOption = priorityTypes ?? [];

					const mainStockId = this.stockTypeEnumOption.find(_x => _x.value === StockTypeEnum.MAIN)?.id;
					const subStockId = this.stockTypeEnumOption.find(_x => _x.value === StockTypeEnum.SUB)?.id;
					this.stockTypeOptions = [
						{
							label$: this.translocoService.selectTranslate("main_stock", {}, "inventoryTransferStockIn"),
							value: mainStockId
						},
						{
							label$: this.translocoService.selectTranslate("sub_stock", {}, "inventoryTransferStockIn"),
							value: subStockId
						}
					];

					const normalId = this.priorityEnumOption.find(_x => _x.value === InventoryPriorityEnum.NORMAL)?.id;
					const urgentId = this.priorityEnumOption.find(_x => _x.value === InventoryPriorityEnum.URGENT)?.id;
					this.priorityOptions = [
						{
							label$: this.translocoService.selectTranslate("normal", {}, "inventoryTransferStockIn"),
							value: normalId,
							status: "success"
						},
						{
							label$: this.translocoService.selectTranslate("urgent", {}, "inventoryTransferStockIn"),
							value: urgentId,
							status: "danger"
						}
					];

					if (!this.isEditMode) {
						this.transferStockInForm.controls.stock_type.setValue(mainStockId);
						this.onStockTypeChanged(this.transferStockInForm.controls.stock_type.value!);
						this.transferStockInForm.controls.priority.setValue(normalId);
					}
				}
			});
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
					this.transferStockInForm = this.fb.group(new InventoryTransferStockInForm());
					const mappedData = InventoryTransferStockInFormModel.mapFromViewModel(response);
					this.transferStockInForm.patchValue(mappedData);

					this.requestToFilter.stock_type_id = [mappedData.stock_type];
					this.itemNameFilter.stock_overview = mappedData.requested_stock;
					this.itemNameFilter.request_to_stock = mappedData.request_to;
					this.requestToFilter.selected_id = mappedData.request_to.toString();
					this.requestToDropDown?.loadDataFromServerV2();

					this.trStockInDetails.transfer_request_items.forEach((each, index) => {
						this.addRow();
						setTimeout(() => {
							this.rowsData.at(index).patchValue(TransferRequestItemFormModel.mapFromViewModel(each));
						}, 1000);
					});
				},
				error: err => {
					this.routeToBack();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	get rowsData(): FormArray<FormGroup<TransferRequestItemForm>> {
		return this.transferStockInForm.controls.transfer_request_item as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public onItemNameValueChanged(data: AutoCompleteOption<InventoryMasterInventoryItemViewModel>, index: number) {
		this.rowsData
			.at(index)
			.get("selected_item")
			?.setValue(data?.data ?? null);
		this.rowsData
			.at(index)
			.get("remaining_qty")
			?.setValue(data?.data?.remaining_qty ?? null);
		this.rowsData
			.at(index)
			.get("request_to_remaining_qty")
			?.setValue(data?.data?.request_to_remaining_qty ?? null);
		this.rowsData
			.at(index)
			.get("outstanding_tr_qty")
			?.setValue(data?.data?.outstanding_tr_qty ?? null);
		this.rowsData
			.at(index)
			.get("reorder_stock_level")
			?.setValue(data?.data?.reorder_stock_level ?? null);
		this.rowsData
			.at(index)
			.get("max_stock_level")
			?.setValue(data?.data?.max_stock_level ?? null);

		let selectedRequiredId: Array<number> = [];
		this.rowsData.controls.forEach(values => {
			selectedRequiredId.push(values.controls.item_id.value!);
			this.excludedItems = this.excludeItems(data?.id ?? null, selectedRequiredId);
		});
	}

	public onRequestToValueChanged(data: AutoCompleteOption<InventoryMasterStockOverviewViewModel>) {
		this.rowsData.clear();

		if (data?.id && this.transferStockInForm.controls.requested_stock.value) {
			this.itemNameFilter.request_to_stock = data.id;
			this.addRow();
		}
	}

	public addRow() {
		this.rowsData.push(this.fb.group<TransferRequestItemForm>(new TransferRequestItemForm()));
		let selectedRequiredId: Array<number> = [];
		this.rowsData.controls.forEach(values => {
			selectedRequiredId.push(values.controls.item_id.value!);
			this.excludedItems = this.excludeItems(null, selectedRequiredId);
		});
	}

	public removeRow(index: number, item_id: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.removeRowActionCall(index, item_id),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          if (item_id) {
            this.isLoading = true;
						this.getTransferStockInListById();
					}
        }
			});
	}

	private removeRowActionCall(index: number, item_id: number) {
    if (item_id) {
			return this.transferStockInWrapperServices.deleteTRItemById(item_id);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

	public onStockTypeChanged(data: number) {
		this.requestToFilter.stock_type_id = [data];
		this.requestToDropDown?.loadDataFromServerV2();
		this.transferStockInForm.controls.request_to.reset();
		this.onRequestToValueChanged(null as any);
	}

	public openFavouriteModel() {
		this.matDialog
			.open(TransferStockInFavoriteListComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				height: MODAL_HEIGHT_LG,
				data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {}
			});
	}

	private excludeItems(selectedId: number | null = null, selectedArray: any[]) {
		let selectedIds = [...selectedArray];
		selectedIds = [...new Set(selectedIds)];
		selectedIds = selectedIds.filter(id => {
			if (selectedId) {
				return id !== selectedId;
			} else {
				return id;
			}
		});
		return selectedIds;
	}


	public get isCancelVisible(): boolean {
		return (
			(this.isEditMode && this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_CREATED) ||
			this.trStockInDetails.tr_status?.name == this.trStatusEnum.TR_SENT ||
			this.trStockInDetails.fulfilment_status?.name == this.fullfillmentStatusEnum.PENDING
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

  public requiredQuantityChanged(value: number, index: number){
    
    if(value > this.rowsData.at(index).get("request_to_remaining_qty")!.value!){
      this.rowsData.at(index).get("required_qty")?.setErrors({ custom: true });
    }else{
      this.rowsData.at(index).get("required_qty")?.setErrors(null);
      this.rowsData.at(index).get("required_qty")?.setValidators([Validators.required]);
      this.rowsData.at(index).get("required_qty")?.updateValueAndValidity();
    }
  }

	private setTableConfig() {
		this.columns = [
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
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "380px",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
				width: "140px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return rowData.controls.selected_item.value?.inventory_type.name;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["category", "category_name"],
				fieldId: "category",
				width: "120px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return rowData.controls.selected_item.value?.category?.category_name;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return `${rowData.controls.remaining_qty.value ?? "-"}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispensing_unit", "unit_english"],
				fieldId: "required_qty",
				width: "60px",
				minWidth: "60px",
				cellTemplate: this.reqQtyTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispensing_unit", "unit_english"],
				fieldId: "unit_du",
				width: "100px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return rowData.controls.selected_item.value?.dispensing_unit?.unit_english;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty_request_to", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["request_to_remaining_qty"],
				fieldId: "remaining_qty_request_to",
				width: "180px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return `${rowData.controls.request_to_remaining_qty.value ?? "-"}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstanding_tr_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["outstanding_tr_qty"],
				fieldId: "outstanding_tr_qty",
				width: "140px",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return `${rowData.controls.outstanding_tr_qty.value ?? "-"}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("reorder_level_max", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["reorder_stock_level"],
				fieldId: "reorder_level_max",
				width: "180px",
				formatter(rowData: any, colDef: any) {
					return `${rowData.controls.reorder_stock_level.value ?? "-"} / ${
						rowData.controls.max_stock_level.value ?? "-"
					}`;
				}
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete_row",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.deleteTemplate
			}
		];
	}

  private submitTRSend() {
    this.isSendTRLoading = true;
    
		this.transferStockInWrapperServices
			.sendTransferRequest(this.trStockInDetails.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSendTRLoading = false;
				})
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"transfer_request_sent_successfully",
						{},
						"inventoryTransferStockIn"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public submitTR(sendTR = false) {
		if (this.transferStockInForm.invalid) {
			this.transferStockInForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		let payload = InventoryTransferStockInPayload.mapFromFormModel(
			this.transferStockInForm.getRawValue() as InventoryTransferStockInFormModel
		);

		payload.transfer_request_items = [];

		this.rowsData.controls.forEach(values => {
			const mappedReqItemPayload = InventoryTransferStockInRequestItemsPayload.mapFromFormModel(
				values.getRawValue() as TransferRequestItemFormModel
			);
			payload.transfer_request_items.push(mappedReqItemPayload);
		});
    payload.is_sent = Number(sendTR && !this.isEditMode);

		this.isLoading = true;
		this.transferStockInWrapperServices
			.createOrUpdateTransferStockIn(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {

          if((sendTR && this.isEditMode)) {
            this.submitTRSend();
          }

					const msg = this.isEditMode
						? "transfer_request_updated_successfully"
						: "transfer_request_created_successfully";
					const successMessage = this.translocoService.translate(msg, {}, "inventoryTransferStockIn");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.isEditMode ? this.getTransferStockInListById() : this.routeToBack();
					!this.isEditMode ? this.headerStockStateService.trigerTabItemCountRefresh(true) : "";
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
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
