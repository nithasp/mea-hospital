import { formatLocalDateTime, parseAndFormatOrderDate, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPatientOrderProcedure } from "../interfaces/http/IPatientOrderProcedure";
import { ISeverityEnum } from "../interfaces/http/ISeverityEnum";
import { IUnit } from "../interfaces/http/IUnit";
import {
	DATE_PAYLOAD_FORMAT,
	DATETIME_DISPLAY_FORMAT,
	DATETIME_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT
} from "@shared/constants/date-time";
import { ActiveMedicalPackageViewModel } from "./active-medical-package.view";

export class PatientOrderProcedureViewModel extends ConcurrencyRequestV2 {
	order_item_id: number;
	order_id: number;
	procedure_id: number;
	assigned_id: number;
	instruction: string;
	instruction_local: string;
	unit_id: IUnit;
	unit_name: string;
	severity: ISeverityEnum;
	price: number;
	procedure_item_price: number;
	order_reason: string;
	order_alert: number;
	is_procedure: number;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	end_date_time?: string;
	ipd_note: string;
	isOpd?: boolean;
	is_off: number;
	off_by: string;
	off_date_time: string;
	note: string;
	off_by_name: string | null;
	patient_medical_package_items?: ActiveMedicalPackageViewModel | null;

	static mapFromHttpModel(httpData: IPatientOrderProcedure): PatientOrderProcedureViewModel {
		const viewData = new PatientOrderProcedureViewModel();
		viewData.order_item_id = httpData.order_item_id;
		viewData.order_id = httpData.order_id;
		viewData.instruction = httpData.instruction;
		viewData.procedure_id = httpData.service_id.id;
		viewData.instruction_local = httpData.instruction_local;
		viewData.price = httpData.price ?? httpData.service_id?.pricing?.opd_price ?? 0;
		viewData.procedure_item_price = httpData.service_id?.pricing?.opd_price ?? 0;
		viewData.severity = httpData.severity;
		viewData.unit_id = httpData.unit_id;
		viewData.unit_name = httpData.unit_id.unit_english;
		viewData.is_procedure = httpData.service_id.is_procedure;
		viewData.is_active = httpData.is_active;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by_name;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.ipd_order_type = httpData?.ipd_order_type;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.end_date_time =
			parseDate(httpData?.end_date_time as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.isOpd = httpData?.isOpd;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.off_date_time = parseAndFormatOrderDate(httpData?.off_date_time as string, DATETIME_PAYLOAD_FORMAT) ?? "";
		viewData.note = httpData?.note;
    viewData.patient_medical_package_items = httpData?.patient_medical_package_items ? ActiveMedicalPackageViewModel.mapFromHttpModel(httpData?.patient_medical_package_items) : null;

		return viewData;
	}
}
