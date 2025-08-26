import {
	InventoryTransferStockInFormModel,
	TransferRequestItemFormModel
} from "../forms/inventory-transfer-stock-in.form";

export class InventoryTransferStockInPayload {
	id: number;
	requested_stock: number;
	department_uuid: string;
	stock_type: number;
	request_to: number;
	priority: number;
	tr_note: string;
	transfer_request_items: InventoryTransferStockInRequestItemsPayload[];
  is_sent: number;

	static mapFromFormModel(formData: InventoryTransferStockInFormModel): InventoryTransferStockInPayload {
		const payload = new InventoryTransferStockInPayload();

		if (formData.id) payload.id = formData.id;
		payload.requested_stock = formData.requested_stock;
		payload.department_uuid = formData.department_uuid;
		payload.stock_type = formData.stock_type;
		payload.request_to = formData.request_to;
		payload.priority = formData.priority;
		payload.tr_note = formData.tr_note;

		return payload;
	}
}

export class InventoryTransferStockInRequestItemsPayload {
	id: number;
	inventory_item_id: number;
	required_qty: number;

	static mapFromFormModel(formData: TransferRequestItemFormModel): InventoryTransferStockInRequestItemsPayload {
		const payload = new InventoryTransferStockInRequestItemsPayload();

		if (formData.id) payload.id = formData.id;
		payload.inventory_item_id = formData.item_id;
		payload.required_qty = formData.required_qty;

		return payload;
	}
}
