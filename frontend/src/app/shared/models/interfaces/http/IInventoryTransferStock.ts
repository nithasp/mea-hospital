import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IInventoryMasterInventoryItem } from "./IInventoryMasterInventoryItem";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";

export interface IInventoryTransferStock extends IConcurrencyRequestV2 {
	tr_number: string;
	requested_stock: IInventoryMasterStockOverview;
	request_to: IInventoryMasterStockOverview;
	department_uuid: string;
	stock_type: IEnumV2;
	priority: IEnumV2;
	tr_note: string;
	tr_cancel_reason: string;
	tr_reject_reason: string;
	tr_status: IEnumV2;
	received_note: string;
	dispatch_note: string;
	fulfilment_status: IEnumV2;
	transfer_request_items: IInventoryTransferStockRequestItems[];
}

export interface IInventoryTransferStockRequestItems extends IConcurrencyRequestV2 {
	inventory_type: IEnumV2;
	required_qty: number;
	is_rejected: boolean;
	unit_price: number;
	dispatch_date: string;
	is_dispatched: boolean;
	received_no: number;
	received_date: string;
	is_canceled: number;
	is_completed: number;
	cancel_reason: string;
	dispatch_status: IEnumV2;
	dispatch_qty: number;
	batch_nos: IInventoryTransferBatchNos[];
  batch_mfd_and_exp_date: IInventoryBatchMfgExpDate[];
	remaining_qty: number;
	max_stock_level: number;
	min_stock_level: number;
	reorder_stock_level: number;
	request_to_remaining_qty: number;
  outstanding_tr_qty: number;
  location: string;
	inventory_item_info: IInventoryMasterInventoryItem;
}

export interface IInventoryTransferStockList {
	transfer_request_id: number;
	transfer_request_no: string;
	item_info: { item_id: number; item_name: string; item_quantity: number }[];
	inventory_types: string[];
	request_date: string;
	request_to: string;
	request_from: string;
	create_by: string;
	tr_status: string;
	fulfillment_status: string;
	priority: string;
	stock_type: string;
	reason: string;
  dispatch_status_flag: string;
}

export interface IInventoryTransferBatchNos extends IConcurrencyRequestV2 {
	batch_no: string;
}

export interface IInventoryBatchMfgExpDate {
  mfd_date: string;
  exp_date: string;
}

export interface IInventoryTransferStockInRejectHistory {
	category: string;
	dispatch_date: string;
	dispatch_qty: number;
	id: number;
	inventory_type: string;
	item_id: string;
	item_name: string;
	reject_date: string;
	required_qty: number;
	unit: string;
  unit_price: number;
  cancel_reason: string;
  updated_by_name: string;
  updated_at: string;
  inventory_type_name: string;
}
