import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IInventoryMasterCategory } from "./IInventoryMasterCategory";
import { IInventoryMasterStockCategory } from "./IInventoryMasterStockCategory";

export interface IInventoryMasterStockOverview extends IConcurrencyRequestV2 {
  stock_info: IEnumV2;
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
	stock_category: IInventoryMasterStockCategory;
	stock_type: IEnumV2;
	note: string;
	reference_code: string;
	cost_center: string;
	respond_cost_center: string;
	erp_stock_id: string;
	start_date: string;
	receive_by_po: number;
	tr_stock_in: number;
	tr_stock_out: number;
	purchase_request: number;
  purchase_request_prefix: string;
	adjust_stock: number;
	waiting_receive: number;
}
