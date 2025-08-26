import { formatLocalDateTime, formatTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ILabBloodStock, ILabBloodType, ILabCommonObject } from "../interfaces/http/ILabBloodStock";

export class LabBloodStockViewModel extends ConcurrencyRequestV2 {
	bag_no: string;
	collected_date: string;
	expiry_date: string;
	stock_status: string;
	stock_note: string;
	disposed_reason: string;
	disposed_date: string;
	disposed_time: string;
	disposed_note: string;
	returned_note: string;
	blood_type: ILabBloodType;
	blood_group: ILabCommonObject;
	blood_rh_factor: ILabCommonObject;
	bag_type: ILabCommonObject;

	static mapFromHttpModel(httpData: ILabBloodStock): LabBloodStockViewModel {
		const viewData = new LabBloodStockViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.bag_no = httpData.bag_no;
		viewData.collected_date = httpData?.collected_date;
		viewData.expiry_date = httpData?.expiry_date;
		viewData.stock_status = httpData.stock_status;
		viewData.stock_note = httpData.stock_note;
		viewData.disposed_reason = httpData.disposed_reason;
		viewData.disposed_date = httpData?.disposed_date;
		viewData.disposed_time = httpData.disposed_time ? formatTime(httpData.disposed_time) : "";
		viewData.disposed_note = httpData.disposed_note;
		viewData.returned_note = httpData.returned_note;
		viewData.blood_type = httpData.blood_type ?? {};
		viewData.blood_group = httpData.blood_group ?? {};
		viewData.blood_rh_factor = httpData.blood_rh_factor ?? {};
		viewData.bag_type = httpData.bag_type ?? {};

		return viewData;
	}
}
