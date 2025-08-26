import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryAdjustStock extends IConcurrencyRequestV2 {
  erp_no: string;
  item_id: string;
  item_name: string;
  inventory_type: string;
  du: string;
  location: string;
  batch_no: BatchNo[];
  remaining_qty: number;
  min_and_max_qty: string;
  active_item: number;
  stock_balance_status: number;
  is_adjust_stock: number;
  inventory_item_id: number;
  adjusted_qty: number;
  adjusted_date: string;
  is_adjusted: string;
}

export interface BatchNo {
  batch_no: string
  remaining_qty: number
  exp_date: string
}