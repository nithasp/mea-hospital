import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { TransferRequestItemForm } from "@shared/models/forms/inventory-transfer-stock-out.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class TransferStockOutViewHelper {
	constructor(private translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<FormGroup<TransferRequestItemForm>>> {
		const columns: Array<ITableColumn<FormGroup<TransferRequestItemForm>>> = [
			{
				columnLabel: of("#"),
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryTransferStockOut"),
				fieldId: "item_id_item_name",
				width: "27%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.item_id_item_name;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				fieldId: "inventory_type",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.inventory_type;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockOut"),
				fieldId: "category",
				width: "5%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.category_type;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryTransferStockOut"),
				fieldId: "location",
				width: "5%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.location;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "remaining_qty_du",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.remaining_qty;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "required_qty_du",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.required_qty;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "dispatch_qty_du",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.dispatch_qty;
				}
			},
		];

		return columns;
	}

	getDispatchItemTableColumnHeaders(): Array<ITableColumn<FormGroup<TransferRequestItemForm>>> {
		const columns: Array<ITableColumn<FormGroup<TransferRequestItemForm>>> = [
			{
				columnLabel: of("#"),
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryTransferStockOut"),
				fieldId: "item_id_item_name",
				width: "27%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.item_id_item_name;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockOut"),
				fieldId: "inventory_type",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.inventory_type;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryTransferStockOut"),
				fieldId: "category",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.category_type;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "required_qty_du",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.required_qty;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryTransferStockOut"),
				fieldId: "batch_no",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "dispatch_qty_du",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.dispatch_qty;
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("dispatch_date_time", {}, "inventoryTransferStockOut"),
				fieldId: "dispatch_date_time",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.dispatch_date_time;
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryTransferStockOut"),
				fieldId: "status",
				width: "10%",
				formatter(rowData: FormGroup<TransferRequestItemForm>, colDef) {
					return rowData.value.status;
				}
			}
		];

		return columns;
	}
}
