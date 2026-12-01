import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterStockOverview } from "../interfaces/http/IInventoryMasterStockOverview";
import { formatLocalDateTime, formatDate } from "@shared/functions/date.functions";
import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterCategoryViewModel } from "./inventory-master-category.view";
import { InventoryMasterStockCategoryViewModel } from "./inventory-master-stock-category";

export class InventoryMasterStockOverviewViewModel extends ConcurrencyRequestV2 {
  stock_info: EnumV2ViewModel;
  institution_id: number;
	institution_uuid: string;
	institution_name: string;
	department_id: number;
	department_uuid: string;
	department_name: string;
	station_id: number;
	station_uuid: string;
	station_name: string;
	stock_id: string;
	stock_name: string;
	stock_category: InventoryMasterStockCategoryViewModel;
	stock_type: EnumV2ViewModel;
	note: string;
	reference_code: string;
	cost_center: string;
	respond_cost_center: string;
	erp_stock_id: string;
	start_date: string;
	receive_by_po: boolean;
	tr_stock_in: boolean;
	tr_stock_out: boolean;
	purchase_request: boolean;
  purchase_request_prefix: string;
	adjust_stock: boolean;
	waiting_receive: boolean;

	static mapFromHttpModel(httpData: IInventoryMasterStockOverview): InventoryMasterStockOverviewViewModel {
		const viewData = new InventoryMasterStockOverviewViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
    viewData.stock_info = EnumV2ViewModel.mapFromHttpModel(httpData.stock_info ?? {});
		viewData.institution_id = httpData.institution_id;
		viewData.institution_uuid = httpData.institution_uuid;
		viewData.institution_name = httpData.institution_name;
		viewData.department_id = httpData.department_id;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.station_id = httpData.station_id;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.stock_id = httpData.stock_id;
		viewData.stock_name = httpData.stock_name;
		viewData.stock_category = InventoryMasterStockCategoryViewModel.mapFromHttpModel(httpData.stock_category ?? {});
		viewData.stock_type = EnumV2ViewModel.mapFromHttpModel(httpData.stock_type ?? {});
		viewData.note = httpData.note;
		viewData.reference_code = httpData.reference_code;
		viewData.cost_center = httpData.cost_center;
		viewData.respond_cost_center = httpData.respond_cost_center;
		viewData.erp_stock_id = httpData.erp_stock_id;
		viewData.start_date = httpData.start_date;
		viewData.receive_by_po = !!httpData.receive_by_po;
		viewData.tr_stock_in = !!httpData.tr_stock_in;
		viewData.tr_stock_out = !!httpData.tr_stock_out;
		viewData.purchase_request = !!httpData.purchase_request;
    viewData.purchase_request_prefix = httpData?.purchase_request_prefix;
		viewData.adjust_stock = !!httpData.adjust_stock;
		viewData.waiting_receive = !!httpData.waiting_receive;

		return viewData;
	}
}
