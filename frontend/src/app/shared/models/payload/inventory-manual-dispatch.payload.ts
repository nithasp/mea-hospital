import { formatDate } from "@shared/functions";

export class InventoryManualDispatchPayload {
	id?: number;
	stock_detail: number;
	manual_dispatch_items: Array<{
		inventory_item_id: number;
		dispense_qty: number;
		mfd_date: string;
		exp_date: string;
		batch: Array<{
			id: number;
			batch_no: string;
			batch_qty: number;
		}>;
	}> = [];
	manual_dispatch_type: number;
	manual_dispatch_category: number;
	dispatch_to: string;
	ref_receive_no: string | null;
	dispatch_by_uuid: string;
	dispatch_by_name: string;
	dispatch_note: string;
	priority: number;
	destination_stock: number;
	manual_dispatch_to_stock_type?: number;
	ref_receive_id: number;
	document: number;

	static mapFromFormModel(formData: any): InventoryManualDispatchPayload {
		const payload = new InventoryManualDispatchPayload();

		if (formData.id) payload.id = formData.id;

		// Stock details and other direct mappings
		payload.stock_detail = formData.stock_detail as number;
		payload.manual_dispatch_type = formData.manual_dispatch_type as number;
		payload.manual_dispatch_category = formData.manual_dispatch_category as number;
		payload.dispatch_to = formData.dispatch_to as string;
		if (formData.ref_receive_no) payload.ref_receive_no = formData.ref_receive_no;
		if (formData.ref_receive_id) payload.ref_receive_id = formData.ref_receive_id;
		payload.dispatch_by_uuid = formData.dispatch_by_uuid as string;
		payload.dispatch_by_name = formData.dispatch_by_name as string;
		payload.dispatch_note = formData.dispatch_note as string;
		payload.priority = formData.priority as number;
		if (formData.destination_stock) payload.destination_stock = formData.destination_stock as number;

		// Map the manual dispatch items and batches
		payload.manual_dispatch_items = (formData.manual_dispatch_items as Array<any>).map(item => ({
			inventory_item_id: item.inventory_item_id,
			dispense_qty: item.dispense_qty,
			note: item.note,
			mfd_date: formatDate(item.mfd_date, "DD-MM-YYYY"),
			exp_date: formatDate(item.exp_date, "DD-MM-YYYY"),
			batch: (item.batch as Array<any>).map(batchItem => ({
				id: batchItem.id,
				batch_no: batchItem.batch_no,
				batch_qty: batchItem.batch_qty
			}))
		}));
		payload.document = formData.document as number;

		return payload;
	}
}

export class InventoryManualDispatchNotepayload {
	id?: number;
	note: string;

	static mapFromFormModel(formData: any): InventoryManualDispatchNotepayload {
		const payload = new InventoryManualDispatchNotepayload();

		payload.id = formData.id;
		payload.note = formData.note;

		return payload;
	}
}
