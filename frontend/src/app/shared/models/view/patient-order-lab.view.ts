import { concatDateTime, formatLocalDate, formatLocalDateTime, formatTime, parseAndFormatOrderDate, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogLabClass } from "../interfaces/http/ICorpCatalogLabClass";
import { IPatientOrderLab } from "../interfaces/http/IPatientOrderLab";
import { IPatientOrderOutlet } from "../interfaces/http/IPatientOrderOutlet";
import { ISeverityEnum } from "../interfaces/http/ISeverityEnum";
import { ICorpLabItemAndGroup } from "../interfaces/http/ICropLabOrderItem";
import {
	DATE_PAYLOAD_FORMAT,
	DATETIME_DISPLAY_FORMAT,
	DATETIME_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
  TIME_RESPONSE_FORMAT
} from "@shared/constants/date-time";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IActiveMedicalPackage } from "../interfaces/http/IPatientActiveMedicalPackage";

export class PatientOrderLabViewModel extends ConcurrencyRequestV2 {
	order_id: number;
	lab_type: string;
	order_reason: string;
	order_alert: number;
	child_item: string[];
	instruction: string;
	instruction_local: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	turn_around_time_unit_name: string;
	price: number;
	lab_item_id: ICorpLabItemAndGroup;
	lab_class_id: ICorpCatalogLabClass;
	outlet: IPatientOrderOutlet;
	severity: ISeverityEnum;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	end_date_time?: string | null;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	isOpd?: boolean;
	type: string;
	is_off?: number;
	off_by: string;
	off_by_name: string | null;
	off_date_time: string;
	start_date_time: string;
	note: string;
	on_behalf?: any;
	self_pay?: boolean;
	opd_price?: number;
	ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	billing_status?: IEnumData;
	cancel_reason: string | undefined;
	lab_item_quantity?: number;
	lab_item_unit_price?: number;
	patient_medical_package_items?: IActiveMedicalPackage | null;

	static mapFromHttpModel(httpData: IPatientOrderLab): PatientOrderLabViewModel {
		const viewData = new PatientOrderLabViewModel();

		viewData.order_id = httpData.order_id;
		viewData.lab_type = httpData.lab_type;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;

		viewData.child_item = httpData.child_item;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.order_item_id = httpData.order_item_id;
		viewData.order_item_status = httpData.order_item_status;
		viewData.turn_around_time = httpData.turn_around_time;
		viewData.turn_around_time_unit = httpData.turn_around_time_unit;
		viewData.turn_around_time_unit_name = httpData?.turn_around_unit_name;
		viewData.price = httpData.price;
		viewData.lab_item_id = httpData.lab_item_id ?? {};
		viewData.lab_class_id = httpData.lab_class_id ?? {};
		viewData.outlet = httpData.outlet;
		viewData.is_active = httpData.is_active;
		viewData.severity = httpData.severity;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by_name;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.ipd_order_type = httpData?.order_type;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.end_date_time = httpData?.end_date_time
			? parseDate(httpData.end_date_time as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT)
			: null;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.isOpd = httpData?.isOpd;
		viewData.type = httpData?.type;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.off_date_time = parseAndFormatOrderDate(httpData?.off_date_time as string, DATETIME_PAYLOAD_FORMAT) ?? "";
    const formattedDate= parseDate(httpData.start_date_time, DAYJS_DATE_FORMAT,DATE_PAYLOAD_FORMAT)
    const formattedTime= formatTime(httpData?.start_date_time?.split(" ")[1], TIME_RESPONSE_FORMAT)
    viewData.start_date_time=formatLocalDate(concatDateTime(formattedDate,formattedTime),DATETIME_DISPLAY_FORMAT)
   
		viewData.note = httpData?.note;
		viewData.on_behalf = httpData?.on_behalf ?? null;
		viewData.self_pay = httpData?.self_pay ? true : false;
		viewData.opd_price = httpData?.item_opd_price;
		viewData.ipd_price = httpData?.item_ipd_price;
		viewData.opd_reimbursement_price = httpData?.opd_reimbursement_price;
		viewData.ipd_reimbursement_price = httpData?.ipd_reimbursement_price;
		viewData.billing_status = httpData?.billing_status;
		viewData.cancel_reason = httpData?.cancel_reason;
		viewData.lab_item_quantity = httpData?.lab_item_quantity;
		viewData.lab_item_unit_price = httpData?.lab_item_unit_price;
		viewData.patient_medical_package_items = httpData?.patient_medical_package_items;

		return viewData;
	}
}
