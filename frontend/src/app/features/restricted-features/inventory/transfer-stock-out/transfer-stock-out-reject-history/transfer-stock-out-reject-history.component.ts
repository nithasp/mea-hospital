import { AfterViewInit, Component, TemplateRef, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { HistoryLogList } from '@shared/components/feature/history-log/history-log.component';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { InventoryTransferStockInRejectHistoryViewModel } from '@shared/models/view/inventory-transfer-stock.view';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';

@Component({
  selector: 'app-transfer-stock-out-reject-history',
  templateUrl: './transfer-stock-out-reject-history.component.html',
  styleUrl: './transfer-stock-out-reject-history.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockOut" }] 

})
export class TransferStockOutRejectHistoryComponent implements AfterViewInit {

  constructor(
		private translocoService: TranslocoService,
  ){

  }

  historyLogList: Array<HistoryLogList> = [];
  columns: ITableColumn<InventoryTransferStockInRejectHistoryViewModel>[] = [];

	@ViewChild("rejectHistoryLog") rejectHistoryLog: DrawerComponent;
	@ViewChild("cancelNoteTemplate") cancelNoteTemplate: TemplateRef<any>;


  toggleDrawer(){
    this.rejectHistoryLog.toggle();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
  }

  private setTableConfig(){
    this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				valueFieldPath: ["inventory_type_name"],
				fieldId: "inventory_type",
			},
      {
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "item_id_name",
        formatter: (rowData: InventoryTransferStockInRejectHistoryViewModel) => {
          return `${rowData?.item_id ?? '-'} / ${rowData?.item_name ?? '-'}`
        }
			},
      {
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_date", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "dispatch_qty_date",
        formatter: (rowData: InventoryTransferStockInRejectHistoryViewModel) => {
          return `${rowData?.required_qty ?? '-'} / ${rowData?.dispatch_date ?? '-'}`
        }
			},
      {
				columnLabel: this.translocoService.selectTranslate("cancel_note", {}, "inventoryTransferStockOut"),
				valueFieldPath: null,
				fieldId: "cancel_note",
        cellTemplate: this.cancelNoteTemplate
			},

    ]
  }

}
