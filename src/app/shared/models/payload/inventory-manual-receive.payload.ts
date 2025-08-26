import { formatDate } from "@shared/functions/date.functions";

export class InventoryManualReceivePayload {
	id?: number;
	is_active: number;
	stock_detail: number;
	stock_manual_receive_items: Array<{
		inventory_item_info: number;
		receive_qty: number;
		batch_info: string;
		mfd_date: string | null;
		exp_date: string;
		note: string;
	}> = [];
	manual_receive_type: number;
	receive_from: string;
	ref_dispatch_no: string;
	received_by_uuid: string;
	received_by_name: string;
	received_note: string;
	document: number;

	static mapFromFormModel(formData: any): InventoryManualReceivePayload {
		const payload = new InventoryManualReceivePayload();

		if (formData.id) payload.id = formData.id;

		// Map stock details
		payload.stock_detail = formData.stock_detail as number;

		// Map stock_manual_receive_items array
		payload.stock_manual_receive_items = (formData.stock_manual_receive_items as Array<any>).map(item => ({
			inventory_item_info: item.inventory_item_info,
			receive_qty: item.receive_qty,
			batch_info: item.batch_info,
			mfd_date: item.mfd_date ? formatDate(item.mfd_date, "DD-MM-YYYY") : null,
			exp_date: formatDate(item.exp_date, "DD-MM-YYYY"),
			note: item.note || ""
		}));

		// Map other form fields
		payload.manual_receive_type = formData.manual_receive_type as number;
		payload.receive_from = formData.receive_from as string;
		payload.ref_dispatch_no = formData.ref_dispatch_no as string;
		payload.received_by_uuid = formData.received_by_uuid as string;
		payload.received_by_name = formData.received_by_name as string;
		payload.received_note = formData.received_note as string;
		payload.document = formData.document as number;
		return payload;
	}
}

export class InventoryManualReceiveNotepayload {
	id?: number;
	note: string;

	static mapFromFormModel(formData: any): InventoryManualReceiveNotepayload {
		const payload = new InventoryManualReceiveNotepayload();

		payload.id = formData.id;
		payload.note = formData.note;

		return payload;
	}
}
