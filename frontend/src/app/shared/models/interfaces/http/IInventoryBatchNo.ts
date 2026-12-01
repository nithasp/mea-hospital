import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryBatchNo {
  is_selected: number;
	id: number;
	batch_info : IBatchInfo;
	remaining_item_qty: number;
	mfd_date: string;
	exp_date: string;
  inventory_item_info: number;
  inventory_type: number;
  dispatch_qty: number;
  stock_detail: number;
  batch_dispatch_quantity?:number
}


export interface IBatchInfo extends IConcurrencyRequestV2 {
  batch_no: string;
}
