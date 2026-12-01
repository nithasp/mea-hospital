import { Component, Input, OnInit } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService,TranslocoModule } from "@jsverse/transloco";
import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TextTitleComponent } from '@ui/text/text-title/text-title.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { CardComponent } from '@ui/cards/card/card.component';
import { InventoryPOReceivedItemViewModel, InventoryReceiveItemViewModel } from '@shared/models/view/inventory-po-receive.view';
import { NotePopoverComponent } from '@shared/components/feature/note-popover/note-popover.component';
import { PricePipe } from '@shared/pipes/format-price.pipe';

@Component({
  selector: 'app-purchase-order-received-items',
  standalone: true,
  imports: [
		CommonModule,
		PopoverModule,
		TranslocoModule,
    GenericTableModule,
		TextInfoComponent,
		TextBadgeComponent,
		IconComponent,
		ButtonComponent,
    BlockInfoComponent,
    TextTitleComponent,
    CardComponent,
    IsEmptyPipe,
    PricePipe,
    NotePopoverComponent
	],
  templateUrl: './purchase-order-received-items.component.html',
  styleUrl: './purchase-order-received-items.component.scss'
})
export class PurchaseOrderReceivedItemsComponent implements OnInit {
  public columns: any[] = [];
  public receivedItems:InventoryReceiveItemViewModel[] = [];
  @Input() receivedItemsDetailsData : InventoryPOReceivedItemViewModel;
  @Input() receivedIndex : number;
  public receivedTotal:number = 0;
  constructor(	
		private translocoService: TranslocoService
	) {
    
  }

  ngOnInit(): void {    
    this.receivedItems = this.receivedItemsDetailsData?.receive_items;
    let total = 0; 
    this.receivedItems.forEach((item, idx)=>{         
      total = Number(item?.sku_price);
      this.receivedTotal += total;
    });   
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setitemToReceiveFormTableConfig()
		}, TABLE_LOAD_DELAY);
  }

  private setitemToReceiveFormTableConfig() {
    this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("#", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["id"],
				fieldId: "id",
        hide:true
			},
      {
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath:["inventory_item_info","item_name"],
				fieldId: "item_name",
        width: "200px",
				minWidth: "200px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
        width: "150px",
				minWidth: "150px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("qty_sku", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["sku_qty"],
				fieldId: "sku_qty",			
			},
      {
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["du_qty"],
				fieldId: "du_qty",
			},			
      {
				columnLabel: this.translocoService.selectTranslate("price_per_unit", {}, "inventoryPurchaseOrderReceive"),
        valueFieldPath: ["sku_unit_price"],
				fieldId: "standard_price",
        width: "150px",
				minWidth: "150px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["location",],
				fieldId: "location"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch", {}, "inventoryPurchaseOrderReceive"),
				valueFieldPath: ["batch_info", "batch_no"],
				fieldId: "batch_no"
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
				fieldId: "note",
			},
      {
				columnLabel: this.translocoService.selectTranslate("remaining_to_receive", {}, "inventoryPurchaseOrderReceive"),
        valueFieldPath: ["inventory_item_info", "remaining_qty"],
				fieldId: "remaining_qty",
        formatter(rowData: any, colDef: any) {   
					return  rowData?.inventory_item_info?.remaining_qty ?? '0';
				} 
			}		
		];
  }
}
