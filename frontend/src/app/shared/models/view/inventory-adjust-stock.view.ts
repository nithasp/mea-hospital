import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { BatchNo, IInventoryAdjustStock } from "../interfaces/http/IInventoryAdjustStock";
import { formatLocalDateTime, getCurrentDateTime, isSameDay, parseDate } from "@shared/functions/date.functions";

export class InventoryAdjustStockViewModel extends ConcurrencyRequestV2 {

  actual_qty: number;
  is_batch_level: number;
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
  isSameDay: boolean;
  is_adjusted: boolean;

    static mapFromHttpModel(httpData: IInventoryAdjustStock): InventoryAdjustStockViewModel {
        const viewData = new InventoryAdjustStockViewModel();


        viewData.id = httpData.id;
        viewData.is_active = httpData.is_active;
        viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
        viewData.created_by = httpData.created_by;
        viewData.created_by_name = httpData.created_by_name;
        viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
        viewData.updated_by = httpData.updated_by;
        viewData.updated_by_name = httpData.updated_by_name;
             
        viewData.erp_no = httpData.erp_no;
        viewData.item_id = httpData.item_id;
        viewData.item_name = httpData.item_name;
        viewData.inventory_type = httpData.inventory_type;
        viewData.du = httpData.du;
        viewData.location = httpData.location;
        viewData.batch_no = httpData.batch_no;
        viewData.remaining_qty = httpData.remaining_qty;
        viewData.min_and_max_qty = httpData.min_and_max_qty;
        viewData.active_item = httpData.active_item;
        viewData.stock_balance_status = httpData.stock_balance_status;
        viewData.is_adjust_stock = httpData.is_adjust_stock;
        viewData.inventory_item_id = httpData.inventory_item_id
        viewData.adjusted_qty = httpData.adjusted_qty; 
        viewData.adjusted_date = httpData.adjusted_date; 
        viewData.is_adjusted = Boolean(httpData.is_adjusted)
        return viewData;
    }
}