import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators, FormControl, ReactiveFormsModule } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FullfillmentStatusEnum, InventoryPOReceiveListTypeEnum, InventoryPOReceiveReceiveTypeEnum, POStatusEnum } from "@shared/enums/inventory.enum";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { finalize, of } from "rxjs";
import { ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { SelectionModel } from "@angular/cdk/collections";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ViewportScroller } from "@angular/common";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { MatDialog } from "@angular/material/dialog";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import {
	InventoryPOReceiveViewModel,
	InventoryPOReceivedItemViewModel,
	InventoryPOReceivingItemViewModel,
	InventoryReceiveItemViewModel
} from "@shared/models/view/inventory-po-receive.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import {
	InventoryPOReceiveForm,
	InventoryPOReceiveItemForm,
	InventoryPOReceiveItemFormModel
} from "@shared/models/forms/inventory-po-receive.form";
import { getCurrentDateTime } from "@shared/functions";
import { InventoryPOReceivePayload } from "@shared/models/payload/inventory-po-receive.payload";
import { HttpErrorResponse } from "@angular/common/http";
import { formatLocalDateTime } from "@shared/functions";
import moment from "moment";

@Component({
	selector: "app-purchase-order-receive-arrived-items-form",
	templateUrl: "./purchase-order-receive-arrived-items-form.component.html",
	styleUrl: "./purchase-order-receive-arrived-items-form.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }]
})
export class PurchaseOrderReceiveArrivedItemsFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	public isLoading: boolean = false;
	public listingType: InventoryPOReceiveListTypeEnum;
	public vat: number = 7;
	public columns: any[] = [];
	public itemstoReceiveColumns: any[] = [];
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowSelected: Array<any> = [];
	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public hasRowSelected: boolean = true;
	public receivedCount: number = 0;
	public itemsSelectedToReceive: boolean = false;
	public form: FormGroup;
	public poItemId: number;
	public isWrongInvoiceControl: FormControl<boolean | null> = new FormControl(false);
	public receiveTypeControl: FormControl<any> = new FormControl();
	public selectedReceiveType: number = 0;
	public isWrongInvoice: boolean = false;
	public partiallyItemSelected: boolean = false;
	public disabledReceivedQty: boolean = false;
	public forceCompleteReasonControl = new FormControl("", Validators.required);

	public receiveTypeOptions: any[] = [];
  public selectedPoitems:Result[] = [];
  public receivedPoitemQty = [];
	public itemList: InventoryPOReceivingItemViewModel[] = [];
	public receivedItemsDetailsDataList: InventoryPOReceivedItemViewModel[] = [];

	// public receivedItemsDetailsDataList: any[] = [
	//   {
	//   "receiving_no": "RE023739",
	//   "received_date": "20-06-2025 11:00",
	//   "received_by":"User Name1",
	//   "received_note": "A design system for enterprise-levelprise-level products 1",
	//   "receivedItemList": [
	//     {
	//       "item_name":"SCALPEL001 / Scalpel",
	//       "inventory_type": "Supply",
	//       "qty_sku": 10,
	//       "qty_du": 500,
	//       "price_per_unit":20.00,
	//       "location":"S210",
	//       "batch": "test-01",
	//       "mfd_date": "20-06-2023",
	//       "exp_date": "20-06-2025",
	//       "received_qty": 500,
	//       "remaining_qty":'0'
	//     }
	//   ]
	// }];
	public viewModelData: InventoryPOReceiveViewModel;
	public poReceiveForm: FormGroup<InventoryPOReceiveForm> = new FormGroup(new InventoryPOReceiveForm());
	public isEdit: boolean = false;
	public isPopoverOpen: boolean = false;
	public noteControl = new FormControl("");
	public isRowLoading: boolean = false;
	public todayDate = getCurrentDateTime();
  public updatedAt: string ='';
  public updatedBy: string ='';
  public poFullfilmentStatusEnum = FullfillmentStatusEnum;
  public poStatusEnum = POStatusEnum;
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private inventoryPoReceiveWrapperService: InventoryPoReceiveWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit(): void {
		this.listingType = this.activatedRoute.snapshot.data["listingType"];
		this.poItemId = this.activatedRoute.snapshot.params["poItemId"];
		this.poReceiveForm = this.fb.group(new InventoryPOReceiveForm());
		this.form = this.fb.group(new InventoryPOReceiveItemForm());
		this.getEnumReceiveTypeData();
		this.getPOItemInfoDataById();   
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setitemToReceiveFormTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getEnumReceiveTypeData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.INVENTORY_PO_RECEIVE_TYPE
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {				
					this.receiveTypeOptions = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
	getPOItemInfoDataById() {
		this.inventoryPoReceiveWrapperService
			.getPoItemInfobyId(this.poItemId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.viewModelData = res;   
          if(this.viewModelData?.invoice_no){
            this.poReceiveForm.controls.receive_type.setValue(this.viewModelData?.receive_type?.id);
            this.poReceiveForm.controls.invoice_no.setValue(this.viewModelData?.invoice_no);
            this.poReceiveForm?.updateValueAndValidity();
          }      
					this.itemList = res?.purchase_order_items ?? [];
          this.updatedBy = this.itemList[0]?.updated_by_name ?? '';
          this.updatedAt =  this.itemList[0]?.updated_at ?? '';
          this.receivedItemsDetailsDataList = res?.purchase_order_receive_list ?? [];
          this.getSelectedRowItemsPoItems();
          this.setRowSelectionFormatter();
          if(this.viewModelData?.po_status?.name === this.poStatusEnum?.PARTIAL_RECEIVE){
            this.partiallyItemSelected = true;
          }          
				}
			});
	}

	get rowsData(): FormArray {
		return this.poReceiveForm.get("receive_items") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public createItemToRecive(mappedData: InventoryPOReceiveItemFormModel): FormGroup {
		let fg: FormGroup<InventoryPOReceiveItemForm>;
		fg = this.fb.group<InventoryPOReceiveItemForm>(new InventoryPOReceiveItemForm());
		fg.patchValue({ ...mappedData });
		return fg;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "20px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "350px",
				minWidth: "350px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					"erp_his_purchase_type",
					{},
					"inventoryPurchaseOrderReceive"
				),
				valueFieldPath: ["erp_his_purchase_type"],
				fieldId: "erp_his_purchase_type",
				width: "200px",
				minWidth: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("erp_pr_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["erp_pr_no"],
				fieldId: "erp_pr_no",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("erp_group_id", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["erp_group_id"],
				fieldId: "erp_group_id",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("gl_id", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["gl_id"],
				fieldId: "gl_id",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_qty"],
				fieldId: "sku_qty",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_unit", "unit_english"],
				fieldId: "sku_unit",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sku_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_du"],
				fieldId: "sku_du",
				width: "130px",
				minWidth: "130px",
				formatter(rowData: any, colDef: any) {
					return `${rowData?.sku_qty} / ${rowData?.du_qty}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_qty"],
				fieldId: "du_qty",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_unit", "unit_english"],
				fieldId: "du_unit",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_unit_du", {}, "inventoryPurchaseOrderReceive"),
        valueFieldPath: ["du_unit_price"],
				fieldId: "du_unit_price",
				width: "130px",
				minWidth: "130px"
				// formatter(rowData: any, colDef: any) {
				// 	return (rowData?.inventory_item_info?.standard_price / rowData?.du_qty).toFixed(2);
				// }
			},
			{
				columnLabel: this.translocoService.selectTranslate("ref_price", {}, "inventoryPurchaseOrderReceive"),
        valueFieldPath: ["ref_price"],
				fieldId: "reference_price",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_unit_sku", {}, "inventoryPurchaseOrderReceive"),
        valueFieldPath: ["sku_unit_price"],
				fieldId: "standard_price",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_price"],
				fieldId: "price_sku",
				width: "130px",
				minWidth: "130px"
				// formatter(rowData: any, colDef: any) {
				// 	return (rowData?.sku_qty * rowData?.inventory_item_info?.standard_price).toFixed(2);
				// }
			},
			{
				columnLabel: this.translocoService.selectTranslate("discount_percent", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["discount_percentage"],
				fieldId: "discount_percent",
				width: "130px",
				minWidth: "130px",
        formatter(rowData: any, colDef: any) {					
					return rowData?.discount_percentage > 0 ? rowData?.discount_percentage : '0';
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("discount_rate", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["discount_rate"],
				fieldId: "discount_rate",
				width: "130px",
				minWidth: "130px"
        // formatter(rowData: any, colDef: any) {
				// 	const skuTotal = rowData?.sku_qty * rowData?.inventory_item_info?.standard_price;
				// 	const vatPrice = skuTotal * (rowData?.vat_percentage / 100);
				// 	const netTotal = skuTotal - vatPrice;
        //   const discount_rate = (rowData?.discount_percentage > 0)? (netTotal*rowData?.discount_percentage / 100) : 0.00;
				// 	return discount_rate > 0.00 ? discount_rate.toFixed(2) : '0.00';
				// }
			},
			{
				columnLabel: this.translocoService.selectTranslate("net_total", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["net_total"],
				fieldId: "net_total",
				width: "130px",
				minWidth: "130px"
				// formatter(rowData: any, colDef: any) {
				// 	const skuTotal = rowData?.sku_qty * rowData?.inventory_item_info?.standard_price;
				// 	const vatPrice = skuTotal * (rowData?.vat_percentage / 100);
				// 	const netTotal = skuTotal - vatPrice;
				// 	return netTotal.toFixed(2);
				// }
			},
			{
				columnLabel: this.translocoService.selectTranslate("asset_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["assert_no"],
				fieldId: "asset_no",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("part_no", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["part_no"],
				fieldId: "part_no",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("principal", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["vendor_principal_primary_contact_person"],
				fieldId: "principal",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("manufacturer", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["vendor_manufacturer_primary_contact_person"],
				fieldId: "manufacturer",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_price"],
				fieldId: "amount_sku",
				width: "130px",
				minWidth: "130px",
				pinned: "right",
				// formatter(rowData: any, colDef: any) {
				// 	return (rowData?.sku_qty * rowData?.inventory_item_info?.standard_price).toFixed(2);
				// }
			}
		];
	}

	private setitemToReceiveFormTableConfig() {
		this.itemstoReceiveColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "row_index",
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["inventory_item_info", "item_name"],
				fieldId: "item_name",
				width: "200px",
				minWidth: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "inventory_type",
				width: "150px",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_qty"],
				fieldId: "sku_qty"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_qty"],
				fieldId: "du_qty"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_per_unit", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "150px",
				minWidth: "150px"        
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["location"],
				fieldId: "location"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["batch_info"],
				fieldId: "batch_info"
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("received_qty_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["receive_qty"],
				fieldId: "receive_qty"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_note", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["note"],
				fieldId: "note"
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/${this.listingType}`]);
	}

	public rowSelectionChanged(data: any) {
		this.rowSelection.clear();
		this.rowSelection.select(...data);
		this.receivedCount = this.rowSelection.selected.length;
    this.rowSelected = this.rowSelection.selected;
		// if (this.receivedCount < this.itemList.length || this.selectedPoitems.length !== 0 && this.selectedPoitems.length < this.itemList.length) {
		// 	this.partiallyItemSelected = true;
		// }
    // if(this.receivedCount === 0 || this.rowSelected.length == 0 || (this.receivedCount === this.itemList.length && this.selectedPoitems.length == 0)){
    //   this.partiallyItemSelected = false;
    // }
    // if(this.rowSelected.length == 0  && this.selectedPoitems.length !== 0 && this.selectedPoitems.length < this.itemList.length){
    //   this.partiallyItemSelected = true;
    // }
	}

	public wrongInvToggleChanged() {
		if (this.poReceiveForm?.controls?.wrong_inv?.value) {
			this.isWrongInvoice = true;
		} else {
			this.isWrongInvoice = false;
		}
	}

	public onReceiveItemClick() {    
		this.itemsSelectedToReceive = true;	
		this.rowSelected.forEach(item => {
      if(this.rowsData.length !== this.itemList.length){
			  this.addRow(item);
       }
		});			
   this.utilityService.scrollToElement("#poreceiveselecteditemsection");
	}

	public addRow(item: InventoryPOReceivingItemViewModel) {
		this.form.markAllAsTouched();
		const mappedData = InventoryPOReceiveItemFormModel.mapFromViewModel(item);
		let formData = this.createItemToRecive(mappedData);
		this.rowsData.push(formData);
		this.rowsData.updateValueAndValidity();
		this.cdr.detectChanges();
	}

	removeRow(index: number) {
		this.rowsData.removeAt(index);    
    const rowsDataLength = this.rowsData?.length;   
		this.rowsData.updateValueAndValidity();
		this.cdr.detectChanges();
    if(rowsDataLength === 0 ){
      this.rowsData.reset();
      this.itemsSelectedToReceive = false;
    }
	}

  public removeAllrows(){
    const rowsDataLength = this.rowsData?.length;
    for(let i=0; i< rowsDataLength; i++){
     this.removeRow(i);
    }
    this.rowsData.reset();
    this.itemsSelectedToReceive = false;
  }

	public openNote(row: any, index: number) {
		this.isPopoverOpen = true;

		const currentNote = row.get("note").value;
		if (currentNote) {
			this.isEdit = false;
		} else {
			this.isEdit = true;
		}
		this.noteControl.patchValue(currentNote);
	}

	public noteChange(data: string) {
		this.noteControl.setValue(data);
	}

	public closeNote() {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	public saveNote(index: number) {
		const row = this.rowsData.at(index);
		if (row) {
			row.get("note")?.setValue(this.noteControl.value);
		}
		this.closeNote();
	}

	onSelectItemToStockSave() {
    if (this.poReceiveForm.invalid) {
      this.poReceiveForm.markAllAsTouched();
      return;
    }  
    if(this.itemList.length > 1 && this.receivedCount < this.itemList.length) {
			this.partiallyItemSelected = true;
		}
    this.updateReceivedItems();
    // if (this.poReceiveForm?.controls?.wrong_inv?.value) {
    //     this.utilityService.scrollToElement("#po-receive-received-items-container");    
    //     this.onMoveToWrongInv();     
		//   }
    // if (!this.isWrongInvoice) {     
    //   this.updateReceivedItems();
    // }   
	}

	public updateReceivedItems() {
		const formsVal = this.poReceiveForm.getRawValue() as any;
    if(this.itemList.length === 1){     
      if(this.selectedPoitems.length > 0){
        let receivedItemIndex = this.selectedPoitems.findIndex((row:any) =>{
            return (row?.item_id === formsVal?.receive_items[0]?.inventory_item_info?.item_id && row?.receive_qty < formsVal?.receive_items[0]?.du_qty);
          }
        );
        if(receivedItemIndex){
          this.partiallyItemSelected = true;        
        }   
      }else{
        if(formsVal?.receive_items[0]?.receive_qty < formsVal?.receive_items[0]?.du_qty){
          this.partiallyItemSelected = true;  
        }
      }
    }else if(this.receivedCount < this.itemList.length) {
      	this.partiallyItemSelected = true;
    }else{
      this.partiallyItemSelected = false;
    }  
		const payload = InventoryPOReceivePayload.mapFromFormModel(formsVal);
		payload.po_id = Number(this.poItemId);
		this.inventoryPoReceiveWrapperService
			.updateReceivedItems(payload)
			.pipe(this.pickUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("Update Successfully", {}, "inventoryManual");
					this.utilityService.showSnackBarCloseLabel(successMessage);
          if(!this.partiallyItemSelected){
            this.router.navigate([
              `${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/complete/${this.poItemId}/view`
            ]);
          }else{
            this.routeToBack();
          }
				},
				error: (error: HttpErrorResponse) => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	public onMoveToWrongInv() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					icon: "warning-rounded",
					iconStatus: "yellow",
					isNoCallBack: true,
					cancelConfig: {
						cancelText: "Close",
						cancelColorbtn: "neutral"
					},
					confirmText: "Confirm",
					confirmBtnType: "primary",
					showConfirmIcon: false,
					description: this.translocoService.selectTranslate(
						"wrong_inv_modal_description",
						{},
						"inventoryPurchaseOrderReceive"
					),
					title: this.translocoService.selectTranslate("wrong_inv_modal_title", {}, "inventoryPurchaseOrderReceive")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.updateReceivedItems();
					}
				}
			});
	}

	onForceComplete() {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("force_complete_title", {}, "inventoryPurchaseOrderReceive"),
					description: this.translocoService.selectTranslate(
						"force_complete_desc",
						{},
						"inventoryPurchaseOrderReceive"
					),
					icon: "help",
					iconStatus: "success",
					reasonLabel: this.translocoService.selectTranslate("reason", {}, "inventoryPurchaseOrderReceive"),
					reasonControl: this.forceCompleteReasonControl,
					deleteActionCallback: () => this.onForceCompleteCallback(),
					successMessage: this.translocoService.translate(
						"force_complete_success_msg",
						{},
						"inventoryPurchaseOrderReceive"
					),
					closeBtnText: this.translocoService.translate("close", {}, "inventoryPurchaseOrderReceive"),
					cancelButtonConfig: {
						cancelBtnColor: "cyan",
						cancelBtnText: this.translocoService.translate("force_complete", {}, "inventoryPurchaseOrderReceive"),
						showCancelBtnIcon: true,
						cancelBtnIcon: "page-last"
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

	private onForceCompleteCallback() {
		const payload: { id: number; complete_note: string } = {
			id: this.poItemId,
			complete_note: this.forceCompleteReasonControl.value?.toString() ?? ""
		};
		return this.inventoryPoReceiveWrapperService.forceCompletePoReceicve(payload);	
	}

	receiveTypeSelectedChanges(event: any) {
		this.selectedReceiveType = event?.id;
    const receiveTypename = this.receiveTypeOptions.find(item => item.id === event?.id);
  	if (receiveTypename?.value === InventoryPOReceiveReceiveTypeEnum?.RECEIVE_ONLY_ACCOUNTING) {
			this.disabledReceivedQty = true;
		} else {
			this.disabledReceivedQty = false;
		}
	}

  onReceiveTypeInitialValueSet(data?:any){
    this.poReceiveForm.controls.receive_type.setValue(data?.id);
    this.poReceiveForm.updateValueAndValidity();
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

  private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: InventoryPOReceivingItemViewModel) => {      
        return (rowData?.receive_fulfillment_status?.name === this.poFullfilmentStatusEnum.RECEIVED)
				// return this.selectedPoitems.findIndex((row:any) =>{
        //     return (row?.item_id === rowData?.inventory_item_info?.item_id && row?.receive_qty === rowData?.du_qty);
        //   }
        // ) > -1;
			}
		};
	}

  onCheckExpDate(row: FormGroup<InventoryPOReceiveItemForm>, index: number){
    const mfd_date = row.get("mfd_date")?.value;
    const exp_date = row.get("exp_date")?.value;    
    const date1 = moment(mfd_date, 'DD-MM-YYYY').valueOf();
    const date2 = moment(exp_date, 'DD-MM-YYYY').valueOf();  
    if (date2 <= date1) {
      const errorMessage = this.translocoService.translate("exp_date_less_or_equal_mfg_date", {}, "inventoryPurchaseOrderReceive");
      this.utilityService.showSnackBarCloseLabel(errorMessage,"error");
      this.rowsData.at(index).get('exp_date')?.setErrors({custom: true});
      this.rowsData.at(index).updateValueAndValidity();
    } 
    
  }

  onRemainingQtyCheck(row: FormGroup<InventoryPOReceiveItemForm>, index: number){
    const receive_qty = row.get("receive_qty")?.value ?? 0;
    const sku_qty = row.get("du_qty")?.value ?? 0;    
    if (receive_qty > sku_qty) {
      const errorMessage = this.translocoService.translate("receive_qty_greater_than_sku_qty", {}, "inventoryPurchaseOrderReceive");
      this.utilityService.showSnackBarCloseLabel(errorMessage,"error");
      this.rowsData.at(index).get('receive_qty')?.setErrors({custom: true});
      this.rowsData.at(index).updateValueAndValidity();
    }
  }

  public getSelectedRowItemsPoItems(){
    this.selectedPoitems = this.aggregateItemQuantities(this.receivedItemsDetailsDataList);
    if(this.selectedPoitems.length !== 0 && this.selectedPoitems.length < this.itemList.length){
      this.partiallyItemSelected = true;
    }
  }

  public aggregateItemQuantities(arr: { receive_items: InventoryReceiveItemViewModel[] }[]): Result[] {
    const allItems = arr.flatMap(obj => obj?.receive_items);   
    const resultMap = allItems.reduce((map, item:any) => {
      if (map[item.inventory_item_info?.item_id]) {
        map[item.inventory_item_info?.item_id].receive_qty += item?.receive_qty;
      } else {
        map[item.inventory_item_info?.item_id] = { item_id: item.inventory_item_info?.item_id, receive_qty: item.receive_qty };
      }
      return map;
    }, {} as Record<number, Result>);  
    return Object.values(resultMap);
  }

}

interface Item {
  id: number;
  item_id: number;
  receive_qty: number;
}
 
interface Result {
  item_id: number;
  receive_qty: number;
}
