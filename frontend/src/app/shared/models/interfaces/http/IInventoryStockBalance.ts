import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface IInventoryStockBalance extends IConcurrencyRequestV2 {
  stock_remaining_qty: number;
  institution_remaining: number;
  cost: number;
  total_amount: number;
  location: string;
  is_active: number;
  min_stock_level : number;
  max_stock_level: number;
  reorder_stock_level: number;
  extra_code: number;
  max_code: number;
  avg_usage_per_day: number;
  avg_usage_per_month: number;
  total_usage: number;
  inventory_day: number;
  stock_level: IEnumV2;
  inventory_type: IEnumV2;
  inventory_item_info: IInventoryItemInfo
  inventory_item_abcved: string;
  out_stand_po: number;
  out_stand_pr: number;
  out_stand_tr: number;
  latest_no_of_days: IEnumV2;
  batch_no: IStockBatchNo[];
}


export interface IInventoryItemInfo {
  id: number;
  is_active: number;
  item_id: string;
  item_name: string;
  stock_status: IEnumV2;
  inventory_type: IEnumV2;
  category: IInventoryCategory;
  sub_category: IInventoryCategory;
  remaining_shelf_life: string;
  reference_price: number;
  cost_type: IEnumV2;
  item_cost: string;
  inventory_price: string;
  item_status: IInventoryItemStatus;
  dispensing_unit: IInventoryDispenseUnit;
  note: string;
  erp_item_code: string;
  erp_item_name: string;
  erp_item_group_id: string;
  erp_item_group_name: string;
  unit_su: number;
  unit_du: number;
  budget_type: string;
  latest_no_of_days: IEnumV2;
  erp_unit_cost: number;
  inventory_item_abcved: string;
}

export interface IInventoryCategory{
  category_name: string;
  id: number;
  is_active: number;
}

export interface IInventoryItemStatus {
  id: number;
  item_status_id: number;
  item_status_name: string;
}

export interface IInventoryDispenseUnit {
  id: number;
  unit_local: string;
  unit_english: string;
}

export interface IStockBatchNo {
  batch_no: string;
  expiry_date: string;
  remaining_qty: number;
  is_alert: number;
	mfg_date: string;
}


