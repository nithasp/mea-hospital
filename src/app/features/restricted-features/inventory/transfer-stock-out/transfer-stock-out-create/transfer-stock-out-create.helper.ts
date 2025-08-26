import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { TransferRequestItemForm } from "@shared/models/forms/inventory-transfer-stock-out.form";
import { InventoryMasterBatchNoViewModel } from "@shared/models/view/inventory-master-batch-no.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class TransferStockOutCreateHelper {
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
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryTransferStockOut"),
				fieldId: "batch_no",
				width: "10%",
				class: "border-l-8 border-l-accent-200"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty_du", {}, "inventoryTransferStockOut"),
				fieldId: "dispatch_qty_du_input",
				width: "10%"
			}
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

	getBatchNoMockAutoCompleteOptions() {
		const mockInventoryBatchData: InventoryMasterBatchNoViewModel[] = [
			{
				id: 1,
				batch_no: "BATCH001",
				remaining_qty: 100,
				mfd: "01-01-2023",
				exp: "01-01-2025"
			},
			{
				id: 2,
				batch_no: "BATCH002",
				remaining_qty: 150,
				mfd: "15-02-2023",
				exp: "15-02-2025"
			},
			{
				id: 3,
				batch_no: "BATCH003",
				remaining_qty: 200,
				mfd: "10-03-2023",
				exp: "10-03-2025"
			},
			{
				id: 4,
				batch_no: "BATCH004",
				remaining_qty: 50,
				mfd: "25-04-2023",
				exp: "25-04-2025"
			},
			{
				id: 5,
				batch_no: "BATCH005",
				remaining_qty: 300,
				mfd: "12-05-2023",
				exp: "12-05-2025"
			},
			{
				id: 6,
				batch_no: "BATCH006",
				remaining_qty: 80,
				mfd: "30-06-2023",
				exp: "30-06-2025"
			},
			{
				id: 7,
				batch_no: "BATCH007",
				remaining_qty: 180,
				mfd: "20-07-2023",
				exp: "20-07-2025"
			},
			{
				id: 8,
				batch_no: "BATCH008",
				remaining_qty: 220,
				mfd: "15-08-2023",
				exp: "15-08-2025"
			},
			{
				id: 9,
				batch_no: "BATCH009",
				remaining_qty: 60,
				mfd: "05-09-2023",
				exp: "05-09-2025"
			},
			{
				id: 10,
				batch_no: "BATCH010",
				remaining_qty: 90,
				mfd: "25-10-2023",
				exp: "25-10-2025"
			}
		];

		return of({
			content: mockInventoryBatchData,
			pageable: {
				sort: {
					empty: false,
					sorted: true,
					unsorted: false
				},
				offset: 0,
				page_number: 0,
				page_size: 15,
				paged: true,
				unpaged: false
			},
			total_elements: 7,
			total_pages: 1,
			last: true,
			size: 15,
			number: 0,
			sort: {
				empty: false,
				sorted: true,
				unsorted: false
			},
			number_of_elements: 7,
			first: true,
			empty: false
		});
	}
}
