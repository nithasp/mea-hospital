import { InventoryMasterStockOverviewFormModel } from "../forms/inventory-master-stock-overview.form";
import { formatDate } from "@shared/functions/date.functions";

export class InventoryMasterStockOverviewPayload {
  id?: number | null;
	is_active: number;
  stock_info: number | null;
  institution_uuid: string | null;
  institution_name: string | null;
  department_uuid: string | null;
  department_name: string | null;
  station_uuid: string | null;
  station_name: string | null;
  stock_id: string | null;
  stock_name: string | null;
  stock_category: number | null;
  stock_type: number | null;
  note: string | null;
  reference_code: string | null;
  cost_center: string | null;
  respond_cost_center: string | null;
  erp_stock_id: string | null;
  start_date: string | null;
  receive_by_po: number;
  tr_stock_in: number;
  tr_stock_out: number;
  purchase_request: number;
  purchase_request_prefix: string;
  adjust_stock: number;
  waiting_receive: number;

	static mapFromFormModel(formData: InventoryMasterStockOverviewFormModel): InventoryMasterStockOverviewPayload {
		const payload = new InventoryMasterStockOverviewPayload();

    formData.id ? payload.id = formData.id : null;
		payload.is_active = Number(formData.is_active);
    payload.stock_info = formData.stock_info;
    payload.institution_uuid = formData.institution_uuid;
    payload.institution_name = formData.institution_name;
    payload.department_uuid = formData.department_uuid;
    payload.department_name = formData.department_name;
    payload.station_uuid = formData.station_uuid;
    payload.station_name = formData.station_name;
    payload.stock_id = formData.stock_id;
    payload.stock_name = formData.stock_name;
    payload.stock_category = formData.stock_category? Number(formData.stock_category) : null;
    payload.stock_type = Number(formData.stock_type);
    payload.note = formData.note;
    payload.reference_code = formData.reference_code;
    payload.cost_center = formData.cost_center;
    payload.respond_cost_center = formData.respond_cost_center;
    payload.erp_stock_id = formData.erp_stock_id;
    payload.start_date = formData.start_date ? formatDate(formData.start_date as string, "DD-MM-YYYY") : null;
    payload.receive_by_po =  Number(formData.receive_by_po);
    payload.tr_stock_in =  Number(formData.tr_stock_in);
    payload.tr_stock_out =  Number(formData.tr_stock_out);
    payload.purchase_request =  Number(formData.purchase_request);
    payload.purchase_request_prefix = formData.purchase_request_prefix ?? "";
    payload.adjust_stock =  Number(formData.adjust_stock);
    payload.waiting_receive =  Number(formData.waiting_receive);
		return payload;
	}
}
