import { AfterViewInit, Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { formatLocalDateTime } from "@shared/functions";

import { CommonModule } from "@angular/common";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { CardComponent } from "@ui/cards/card/card.component";
import { of } from "rxjs";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { WatingReceiveFullfillmentStatusEnum } from "@shared/enums/inventory.enum";

@Component({
  standalone: true,
  imports: [
		CommonModule,
		PopoverModule,
		TranslocoModule,
		TextInfoComponent,
		TextBadgeComponent,
		IconComponent,
		ButtonComponent,
    BlockInfoComponent,
    TextTitleComponent,
    IsEmptyPipe,
    ChipStatusComponent,
    GenericTableModule,
    CardComponent
	],
  selector: 'app-waiting-receive-received-items',
  templateUrl: './waiting-receive-received-items.component.html',
  styleUrl: './waiting-receive-received-items.component.scss'
})

export class WaitingReceiveReceivedItemsComponent implements OnInit, AfterViewInit{
  @ViewChild("id") idTemplate!: TemplateRef<any>;

  @Input() receivedItemDetails: any;
  public receivedDate : string = '';   
  public statusEnum = StatusEnum;
  public receivedItemList: any[] = [];
  public isLoading : boolean = true;
  constructor(		
		private translocoService: TranslocoService
	) {}

  receivedColumns: any = [];
  
  ngOnInit(): void {   
    this.receivedItemList = this.receivedItemDetails?.stock_manual_dispatch_items.filter((item:any)=> (item?.is_received === 1)) ?? [];   
    if( this.receivedItemList.length > 0 || this.receivedItemList.length === 0){
      this.isLoading = false;
    } 
    this.receivedDate = this.receivedItemDetails?.received_date ? formatLocalDateTime( this.receivedItemDetails?.received_date, "DD-MM-YYYY, hh:mm a" ) : "";
   }

  ngAfterViewInit(): void { 
    setTimeout(() => {			
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
  }

  setTableConfig(){
    this.receivedColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "20px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_item_info","item_name"],
				fieldId: "item_name",
				width: "420px",
				minWidth: "420px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["inventory_type","name"],
				fieldId: "inventory_type",
				width: "130px",
				minWidth: "130px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "130px",
				minWidth: "130px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["batch",0,"batch_info", "batch_no"],
				fieldId: "batch_no1",
				width: "130px",
				minWidth: "130px",      
			},      
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "130px",
				minWidth: "130px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "130px",
				minWidth: "130px"
			},		
      {
				columnLabel: this.translocoService.selectTranslate("dispatch_qty", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["dispense_qty"],
				fieldId: "dispatch_qty",
				width: "130px",
				minWidth: "130px",
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryWaitingReceive"),
				valueFieldPath: ["unit_du"],
				fieldId: "unit_du",
				width: "130px",
				minWidth: "130px",
        formatter(rowData: any, colDef: any) {					
					return rowData?.unit_price ? rowData?.unit_price.toFixed(2) : '0.00';     
				}
			}				
		];   
  }


}
