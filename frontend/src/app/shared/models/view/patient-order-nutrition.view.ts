import {
	DATE_PAYLOAD_FORMAT,
	DATETIME_DISPLAY_FORMAT,
	DATETIME_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
	DAYJS_DATE_FORMAT_SLASH,
	TIME_RESPONSE_FORMAT
} from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpNutritionItem } from "../interfaces/http/ICorpNutritionItem";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatientOrderNutrition } from "../interfaces/http/IPatientOrderNutrition";
import {
	formatLocalDate,
	formatLocalDateTime,
	formatTime,
	parseAndFormatOrderDate,
	parseDate
} from "@shared/functions/date.functions";

export class PatientOrderNutritionViewModel extends ConcurrencyRequestV2 {
	order_item_id: number;
	order_id: number;
	nutrition_item: ICorpNutritionItem;
	meal_group: IEnumData;
	meal_sub_group: IEnumData;
	instruction: string;
	order_item_status: string;
	quantity: number;
	price: number;
	station_uuid?: string;
	station_name?: string;
	department_name?: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	start_date_time?: string | null;
	end_date_time?: string | null;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	isOpd?: boolean;
	type: string;
	note: string;
	on_behalf?: any;
	is_off: number;
	off_by: string;
	off_by_name: string | null;
	self_pay?: boolean;
	opd_price?: number;
	ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	billing_status?: IEnumData;
	off_date_time?: string;
	cancel_reason?: string;
  nutrition_unit_price?: number;

	static mapFromHttpModel(httpData: IPatientOrderNutrition): PatientOrderNutritionViewModel {
		const viewData = new PatientOrderNutritionViewModel();
		viewData.order_item_id = httpData.order_item_id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by_name;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.order_id = httpData.order_id;
		viewData.nutrition_item = httpData.nutrition_item;
		viewData.meal_group = httpData.meal_group;
		viewData.meal_sub_group = httpData.meal_sub_group;
		viewData.instruction = httpData.instruction;
		viewData.order_item_status = httpData.order_item_status;
		viewData.quantity = httpData.quantity;
		viewData.price = httpData.price;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.department_name = httpData.department_name;
		viewData.ipd_order_type = httpData?.order_type;
		viewData.ipd_start_date =
			parseDate(httpData?.start_date_time as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null;
		viewData.ipd_start_time = httpData?.start_date_time
			? formatTime(httpData?.start_date_time?.split(" ")[1], TIME_RESPONSE_FORMAT)
			: "";
		viewData.ipd_end_date = httpData?.end_date_time;
		viewData.start_date_time = httpData?.start_date_time;
		viewData.end_date_time = httpData?.end_date_time
			? parseDate(httpData.end_date_time as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT)
			: null;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.isOpd = httpData?.isOpd;
		viewData.type = httpData?.type;
		viewData.note = httpData?.note;
		viewData.on_behalf = httpData?.on_behalf;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.self_pay = httpData?.self_pay ? true : false;
		viewData.opd_price = httpData?.item_opd_price;
		viewData.ipd_price = httpData?.item_ipd_price;
		viewData.opd_reimbursement_price = httpData?.opd_reimbursement_price;
		viewData.ipd_reimbursement_price = httpData?.ipd_reimbursement_price;
		viewData.billing_status = httpData?.billing_status;
		viewData.off_date_time = parseAndFormatOrderDate(httpData?.off_date_time as string, DATETIME_PAYLOAD_FORMAT) ?? "";
		viewData.cancel_reason = httpData?.cancel_reason;
    viewData.nutrition_unit_price = httpData?.nutrition_unit_price;

		return viewData;
	}
}
