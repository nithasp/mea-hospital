import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators, FormControl, ReactiveFormsModule } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FullfillmentStatusEnum, InventoryPOReceiveListTypeEnum, POStatusEnum } from "@shared/enums/inventory.enum";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { finalize, of } from "rxjs";
import { SelectionModel } from "@angular/cdk/collections";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ViewportScroller } from "@angular/common";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import { InventoryPOReceiveViewModel, InventoryPOReceivedItemViewModel, InventoryReceiveItemViewModel } from "@shared/models/view/inventory-po-receive.view";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MatDialog } from "@angular/material/dialog";
import { InventoryPOReceivePayload } from "@shared/models/payload/inventory-po-receive.payload";
import { HttpErrorResponse } from "@angular/common/http";

@Component({
  selector: 'app-purchase-order-receive-complete-item-details',
  templateUrl: './purchase-order-receive-complete-item-details.component.html',
  styleUrl: './purchase-order-receive-complete-item-details.component.scss'
})
export class PurchaseOrderReceiveCompleteItemDetailsComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("id") idTemplate!: TemplateRef<any>;
  public isLoading: boolean = false;
  public listingType: InventoryPOReceiveListTypeEnum;
  public vat:number = 7;
  public columns: any[] = []; 
	public rowSelected: Array<any> = [];
	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
  public hasRowSelected: boolean = true;
  public receivedCount: number = 0;
  public itemsSelectedToReceive: boolean = false;
  public form: FormGroup;
  public poItemId: number;
  public receiveTypeOptions:Array<AutoCompleteOption<any>> = [];
  public itemList:any[] = [];  
  public receivedItemsDetailsDataList: InventoryPOReceivedItemViewModel[] = [];
  public viewModelData: InventoryPOReceiveViewModel;
  public updatedAt: string ='';
  public updatedBy: string ='';
  public selectedPoitems:Result[] = [];
  public isWrongInvoiceControl: FormControl<boolean | null> = new FormControl(false);
  public isWrongInvoice: boolean = false;
  public poFullfilmentStatusEnum = FullfillmentStatusEnum;
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
    private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private fb: FormBuilder,
		private matDialog: MatDialog,
    private inventoryPoReceiveWrapperService: InventoryPoReceiveWrapperServices,
	) {
    super();
  }

  ngOnInit(): void {
    this.listingType = this.activatedRoute.snapshot.data["listingType"];
    this.poItemId = this.activatedRoute.snapshot.params['poItemId'];
    this.form = this.fb.group({ itemToReceiveForm: this.fb.array([]) });
    this.getPOItemInfoDataById();
  }

  getPOItemInfoDataById(){
    this.inventoryPoReceiveWrapperService.getPoItemInfobyId(this.poItemId).pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    ).subscribe({
      next: res => {       
        this.viewModelData = res;
        this.itemList = res?.purchase_order_items ?? [];
        this.updatedBy = this.itemList[0]?.updated_by_name ?? '';
        this.updatedAt =  this.itemList[0]?.updated_at ?? '';
        this.receivedItemsDetailsDataList = res?.purchase_order_receive_list ?? [];
        this.isWrongInvoice = this.viewModelData?.is_wrong_invoice as boolean;        
        this.isWrongInvoiceControl.setValue(this.isWrongInvoice);
        this.isWrongInvoiceControl.updateValueAndValidity();
        this.getSelectedRowItemsPoItems();
      }
    })
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();	
			this.setTableConfig();    
		}, TABLE_LOAD_DELAY);
  }

  get rowsData(): FormArray {
		return this.form.get("itemToReceiveForm") as FormArray;
	}

  get formValues() {
		return this.rowsData.getRawValue();
	}

  wrongInvToggleChanged(){
    if(!this.isWrongInvoiceControl.value){
      this.onMoveToWrongInv();
    }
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
						this.updateWrongInOff();
					}
				}
			});
	}

  public updateWrongInOff() {
		const payload = {
      po_id:Number(this.poItemId),
      wrong_inv:0
    }
		this.inventoryPoReceiveWrapperService
			.updateWrongInvStatus(payload)
			.pipe(this.pickUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("Update Successfully", {}, "inventoryManual");
					this.utilityService.showSnackBarCloseLabel(successMessage);         
            this.routeToBack();          
				},
				error: (error: HttpErrorResponse) => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

  public createItemToRecive(itemToReceiveForm: { batch: any; mfg_date: any, exp_date:any, received_qty:any}): FormGroup {
		return this.fb.group({
			batch: [itemToReceiveForm.batch, Validators.required],
			mfg_date: [itemToReceiveForm.mfg_date],
      exp_date: [itemToReceiveForm.mfg_date,Validators.required],
      received_qty:[itemToReceiveForm.received_qty],
		});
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
				valueFieldPath: ["inventory_item_info","item_name"],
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
				columnLabel: this.translocoService.selectTranslate("erp_his_purchase_type", {}, "inventoryPurchaseOrderReceive"),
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
        valueFieldPath:["sku_unit", "unit_english"],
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
        valueFieldPath:["du_unit", "unit_english"],
				fieldId: "du_unit",
				width: "130px",
				minWidth: "130px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("price_unit_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_unit_price"],
				fieldId: "price_unit_du",
				width: "130px",
				minWidth: "130px"
        // formatter(rowData: any, colDef: any) {     
				// 	return (rowData?.inventory_item_info?.standard_price/rowData?.du_qty).toFixed(2);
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
				fieldId: "price_unit_sku",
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
				minWidth: "130px"
        // formatter(rowData: any, colDef: any) {					
				// 	return rowData?.discount_percentage > 0 ? rowData?.discount_percentage : '0';
				// }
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
				minWidth: "130px", 
        // formatter(rowData: any, colDef: any) {        
        //   const skuTotal = (rowData?.sku_qty * rowData?.inventory_item_info?.standard_price);
        //   const vatPrice =  skuTotal * (rowData?.vat_percentage/100);
        //   const netTotal = (skuTotal-vatPrice);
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
				minWidth: "130px",
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_price"],
				fieldId: "amount_sku",
				width: "130px",
				minWidth: "130px",
        pinned:"right",
        // formatter(rowData: any, colDef: any) {
				// 	return (rowData?.sku_qty * rowData?.inventory_item_info?.standard_price).toFixed(2);
				// } 
			},
      {
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right",
        formatter(rowData: any, colDef: any) {
					return (rowData?.sku_qty * rowData?.inventory_item_info?.standard_price).toFixed(2);
				} 
			}				
		];  
  }  

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/${this.listingType}`]);
	}  
  public getSelectedRowItemsPoItems(){
    this.selectedPoitems = this.aggregateItemQuantities(this.receivedItemsDetailsDataList);   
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

  hideCheckBtn(rowData:any){    
    return rowData?.receive_fulfillment_status?.name !== this.poFullfilmentStatusEnum.RECEIVED;
    //return (this.selectedPoitems.findIndex((row:any) =>{ return (row?.item_id === rowData?.inventory_item_info?.item_id);}) > -1);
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
