import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryPOReceiveListTypeEnum } from "@shared/enums/inventory.enum";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { finalize, of } from "rxjs";
import { InventoryPOReceiveViewModel, InventoryPOReceivingItemViewModel } from "@shared/models/view/inventory-po-receive.view";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";

@Component({
	selector: "app-purchase-order-receive-pending-item-details",
	templateUrl: "./purchase-order-receive-pending-item-details.component.html",
	styleUrl: "./purchase-order-receive-pending-item-details.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }]
})
export class PurchaseOrderReceivePendingItemDetailsComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("id") idTemplate!: TemplateRef<any>;
  public isLoading: boolean = false;
  public listingType: InventoryPOReceiveListTypeEnum;
  public vat:number = 7;
  public columns: any[] = [];
  public viewModelData: InventoryPOReceiveViewModel;
  public poItemId:number
  public itemList: InventoryPOReceivingItemViewModel[] = [];
  public updatedAt: string ='';
  public updatedBy: string ='';
  constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
    private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
    private inventoryPoReceiveWrapperService: InventoryPoReceiveWrapperServices,
	) {
    super();
  }

  ngOnInit(): void {
    this.listingType = this.activatedRoute.snapshot.data["listingType"];   
    this.poItemId = this.activatedRoute.snapshot.params["poItemId"];  
    this.getPOItemInfoDataById();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();	
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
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
      }
    })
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
				valueFieldPath: ["sku"],
				fieldId: "sku",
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
        valueFieldPath: ["inventory_item_info", "dispensing_unit", "unit_english"],
				fieldId: "unit_english",
				width: "130px",
				minWidth: "130px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("price_unit_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_unit_price"],
				fieldId: "price_unit_du",
				width: "130px",
				minWidth: "130px"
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
				minWidth: "130px"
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
			}				
		];  
  }

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/${this.listingType}`]);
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

}
