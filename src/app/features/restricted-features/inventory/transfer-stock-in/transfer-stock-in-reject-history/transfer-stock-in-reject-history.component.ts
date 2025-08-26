import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryTransferStockInRejectHistoryViewModel } from "@shared/models/view/inventory-transfer-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize } from "rxjs";

@Component({
	selector: "app-transfer-stock-in-reject-history",
	templateUrl: "./transfer-stock-in-reject-history.component.html",
	styleUrl: "./transfer-stock-in-reject-history.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInRejectHistoryComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = true;
	public rejectedTotalItems: number = 0;
	public rejectedItemList: Array<InventoryTransferStockInRejectHistoryViewModel> = [];
	public rejectedItemColumns: ITableColumn<InventoryTransferStockInRejectHistoryViewModel>[] = [];

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private transferStockInWrapperServices: InventoryTransferStockInWrapperServices,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			tr_id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.getReceiveRejectHistoryLog();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setRejectedTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getReceiveRejectHistoryLog() {
		this.transferStockInWrapperServices
			.receiveRejectHistoryLog({ id: Number(this.data?.tr_id) })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.rejectedItemList = response.content ?? [];
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setRejectedTableConfig() {
		this.rejectedItemColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("reject_date", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["reject_date"],
				fieldId: "reject_date",
				width: "160px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["item_id"],
				fieldId: "item_name",
				width: "240px",
        formatter(rowData: any, colDef: any) {
					return `${rowData.item_id} / ${rowData.item_name}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["category"],
				fieldId: "category",
				width: "140px",
				minWidth: "140px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["unit"],
				fieldId: "unit_du",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_date", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["dispatch_date"],
				fieldId: "dispatch_date",
				width: "160px"
			}
		];
	}
}
