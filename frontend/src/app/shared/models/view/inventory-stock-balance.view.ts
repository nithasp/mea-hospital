import { IChipSet } from "@ui/chips/chips.interfaces";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryItemInfo, IInventoryStockBalance, IStockBatchNo } from "../interfaces/http/IInventoryStockBalance";
import { formatLocalDateTime, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { IEnumV2 } from "../interfaces/base/IEnumV2";
import { EnumV2ViewModel } from "./enum-v2.view";

export class InventoryStockBalanceViewModel extends ConcurrencyRequestV2 {
  inventory_item_id: number;
  item_id: string;
  item_name: string;
  dispensing_unit: string;
  stock_remaining_quantity: number;
  avg_stock_quantity: number;
  institution_remaining: number;
  cost: number;
  total_amount: number;
  min_stock_level: number;
  max_stock_level: number;
  reorder_stock_level: number;
  out_stand_po: number;
  out_stand_pr: number;
  out_stand_tr: number;
  total_usage: number;
  abcVed: string;
  location: string;
  item_status_name: string;
  stock_level_id: number;
  stock_level_name: string;
  extra_code: number;
  max_code: number;
  no_of_days: number;
  inventory_days: number;
  avg_usage_per_day: number;
  avg_usage_per_month: number;
  inventory_item_info: InventoryInfoViewModel;
  inventory_type_name: string;
  batch_no_details : StockBalanceBatchNoViewModel[];
  inventory_type?: EnumV2ViewModel;
  

	static mapFromHttpModel(httpData: IInventoryStockBalance): InventoryStockBalanceViewModel {
		const viewData = new InventoryStockBalanceViewModel();
		const currentDate = getCurrentLocalDateTime("DD-MM-YYYY");
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.inventory_item_id = httpData?.inventory_item_info?.id;
		viewData.item_id = httpData?.inventory_item_info?.item_id;
		viewData.item_name = httpData?.inventory_item_info?.item_name;
		viewData.dispensing_unit = httpData.inventory_item_info?.dispensing_unit?.unit_english;
		viewData.stock_remaining_quantity = httpData?.stock_remaining_qty;
		viewData.avg_stock_quantity = httpData?.avg_usage_per_month;
		viewData.cost = httpData?.cost;
		viewData.total_amount = httpData?.total_amount;
		viewData.min_stock_level = httpData?.min_stock_level;
		viewData.max_stock_level = httpData?.max_stock_level;
		viewData.reorder_stock_level = httpData?.reorder_stock_level;
		viewData.out_stand_po = httpData?.out_stand_po;
		viewData.out_stand_pr = httpData?.out_stand_pr;
		viewData.out_stand_tr = httpData?.out_stand_tr;
		viewData.item_status_name = httpData?.inventory_item_info?.item_status?.item_status_name;
		viewData.location = httpData?.location;
		viewData.institution_remaining = httpData?.institution_remaining;
		viewData.stock_level_id = httpData?.stock_level?.id;
		viewData.stock_level_name = httpData?.stock_level?.name;
		viewData.abcVed = httpData?.inventory_item_abcved;
		viewData.no_of_days = httpData?.latest_no_of_days?.id;
		viewData.max_code = httpData?.max_code;
		viewData.extra_code = httpData?.extra_code;
		viewData.inventory_days = httpData?.inventory_day;
		viewData.total_usage = httpData?.total_usage;
		viewData.avg_usage_per_day = httpData?.avg_usage_per_day;
		viewData.avg_usage_per_month = httpData?.avg_usage_per_month;
		viewData.inventory_item_info = InventoryInfoViewModel.mapFromHttpModel(httpData?.inventory_item_info);
		viewData.inventory_type_name = httpData?.inventory_type?.name;
    viewData.inventory_type = EnumV2ViewModel.mapFromHttpModel(httpData?.inventory_type ?? {});

    viewData.batch_no_details = httpData?.batch_no?.map(_batchInfo => StockBalanceBatchNoViewModel.mapFromHttpModel(_batchInfo)) ?? [];

		return viewData;
	}
}

export class InventoryInfoViewModel {
  id:number;
  inventory_type: string;
  category: string;
  sub_category: string;
  budget_type: string;
  reference_price: number;
  stock_status_name: string;
  cost_type_name: string;
  item_cost: string;
  inventory_price: string;
  note: string;
  erp_item_code: string;
  erp_item_name: string;
  erp_item_group_id: string;
  erp_item_group_name: string;
  unit_su: number;
  unit_du: number;
  erp_cost: number;
  item_id: string;
  item_name: string;
  remaining_shelf_life: string;
  abc_ved: string;
  is_active: number;
  dispensing_unit: string;

	static mapFromHttpModel(httpData: IInventoryItemInfo): InventoryInfoViewModel {
		const viewData = new InventoryInfoViewModel();

    viewData.item_id = httpData?.item_id;
    viewData.id = httpData?.id;
    viewData.item_name = httpData?.item_name;
    viewData.inventory_type = httpData?.inventory_type.name;
    viewData.category = httpData?.category?.category_name;
    viewData.sub_category = httpData?.sub_category?.category_name;
    viewData.budget_type = httpData?.budget_type;
    viewData.reference_price = httpData?.reference_price;
    viewData.stock_status_name = httpData?.stock_status?.name;
    viewData.cost_type_name = httpData?.cost_type?.name;
    viewData.item_cost = httpData?.item_cost;
    viewData.inventory_price = httpData?.inventory_price;
    viewData.note = httpData?.note;
    viewData.erp_item_code = httpData?.erp_item_code;
    viewData.erp_item_group_id = httpData?.erp_item_group_id;
    viewData.erp_item_group_name = httpData?.erp_item_group_name;
    viewData.erp_item_name = httpData?.erp_item_name;
    viewData.unit_su = httpData?.unit_su;
    viewData.unit_du = httpData?.unit_du;
    viewData.erp_cost = httpData?.erp_unit_cost;
    viewData.remaining_shelf_life = httpData?.remaining_shelf_life;
    viewData.abc_ved = httpData?.inventory_item_abcved;
    viewData.is_active = httpData?.is_active;
    viewData.dispensing_unit = httpData?.dispensing_unit?.unit_english;

    return viewData;
}}

export class StockBalanceBatchNoViewModel {
  batch_no: string;
  expiry_date: string;
  remaining_qty: number;
  is_alert: boolean;
	mfg_date: string;

	static mapFromHttpModel(httpData: IStockBatchNo): StockBalanceBatchNoViewModel {
    const viewData = new StockBalanceBatchNoViewModel();

    viewData.batch_no = httpData?.batch_no;
    viewData.expiry_date = httpData?.expiry_date? formatLocalDateTime(httpData?.expiry_date, "DD-MM-YYYY") : "";
    viewData.remaining_qty = httpData?.remaining_qty;
    viewData.is_alert = !!httpData?.is_alert
    viewData.mfg_date = httpData?.mfg_date? formatLocalDateTime(httpData?.mfg_date, "DD-MM-YYYY") : "";

    return viewData;
  }
}