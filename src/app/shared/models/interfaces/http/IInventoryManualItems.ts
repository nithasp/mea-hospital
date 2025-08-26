import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { BatchInfo, InventoryItemInfo, StockDetail } from "./IInventoryManual";

export interface IInventoryManualItems extends IConcurrencyRequestV2 {
	id: number;
	received_no: string;
	stock_detail: StockDetail;
	stock_manual_receive_items: StockManualReceiveItem[];
	manual_receive_type: IEnumV2;
	total_items: number;
	receive_from: string;
	ref_dispatch_no: string;
	received_by_uuid: string;
	received_by_name: string;
	received_note: string;
	document: any;
}

export interface StockManualReceiveItem extends IConcurrencyRequestV2 {
	id: number;
	inventory_item_info: InventoryItemInfo;
	inventory_type: IEnumV2;
	receive_qty: number;
	batch_info: BatchInfo;
	mfd_date: string;
	exp_date: string;
	note: string;
	unit_price: number;
}
