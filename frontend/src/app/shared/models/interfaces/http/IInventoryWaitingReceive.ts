import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IAttachmentV2 } from "./IAttachmentV2";
import { IInventoryBatchNo } from "./IInventoryBatchNo";
import { IInventoryMasterInventoryItem } from "./IInventoryMasterInventoryItem";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";

export interface IInventoryWaitingReceiveItem extends IConcurrencyRequestV2 {
	dispatch_no: string;
	from_stock_detail: IInventoryMasterStockOverview;
	stock_manual_dispatch_items: Array<IInventoryWaitingReceiveDispatchItem>;
	manual_dispatch_type: IEnumV2;
	manual_dispatch_category: IEnumV2;
	dispatch_to: string;
	ref_receive_no?: string;
	dispatch_by_uuid: string;
	dispatch_by_name: string;
	dispatch_note: string;
	dispatch_status: IEnumV2;
	fulfillment_status: string;
	document: IAttachmentV2;
	priority: IEnumV2;
	stock_detail: IInventoryMasterStockOverview;
	receiving_no?: string;
	total_items: number;
	received_date: string;
	received_by_uuid: string;
	received_by_name: string;
	received_note: string;
}

export interface IInventoryWaitingReceiveDispatchItem extends IConcurrencyRequestV2 {
	inventory_item_info: IInventoryMasterInventoryItem;
	inventory_type: IEnumV2;
	dispense_qty: number;
	mfd_date: string;
	exp_date: string;
	note: string;
	unit_price: number;
	is_dispatched: number;
	batch: IInventoryBatchNo;
	receive_fulfillment_status: IEnumV2;
	location: IEnumV2;
	movement_category: string;
	quantity: number;
}

export interface IInventoryWaitingReceiveList {
  id:number;
  created_at: string;
	dispatch_no: string;
	from_stock_detail: string;
	manual_dispatch_category: string;	
	fulfillment_status: string;	
  priority: string
}
