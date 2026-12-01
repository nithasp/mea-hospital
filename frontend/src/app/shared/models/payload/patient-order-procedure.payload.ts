import { concatLocalDateTime, formatDate, parseDate } from "@shared/functions/date.functions";
import { PatientOrderProcedureFormModel } from "../forms/patient-order-procedure.form";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class PatientOrderProcedurePayload {
	service_id: number;
	assigned_id: number;
	order_item_id: number;
	instruction: string;
	instruction_local: string;
	unit_id: number;
	severity_id: number;
	price: number;
	start_date: string;
	start_time: string;
	duration: string;
	item_status: string;
	item_quantity: number;
	staff_uuid: string;
	staff_name: string;
	item_id: number;
	order_alert: number;
	order_reason: string;
	medical_package_item_id: number | null;
	order_quantity: number | null;

	static mapFromFormModel(
		formData: PatientOrderProcedureFormModel,
		defaultSeverityId: number | null = null
	): PatientOrderProcedurePayload {
		const payload = new PatientOrderProcedurePayload();
		const formattedDate = parseDate(formData.start_date, "DD-MM-yyyy", DATE_PAYLOAD_FORMAT);
		const startDateTime =
			formData.start_date && formData.start_time ? concatLocalDateTime(formattedDate, formData.start_time) : "";
		payload.service_id = formData.procedure_id;
		payload.item_id = formData.order_item_id;
		payload.order_item_id = formData.order_item_id;
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.unit_id = formData.unit_id;
		payload.severity_id = formData.severity_id ?? defaultSeverityId;
		payload.price = formData.price;
		payload.start_time = startDateTime ? formatDate(startDateTime, TIME_PAYLOAD_FORMAT) : "";
		payload.duration = formData.duration ?? "00:00";
		payload.item_status = formData.item_status ?? "Start";
		payload.item_quantity = formData.item_quantity || 0;
		payload.staff_uuid = formData.staff_uuid;
		payload.staff_name = formData.staff_name;
		payload.order_reason = formData.order_reason;
		payload.order_alert = formData.order_alert;
		payload.start_date = formData.start_date;
		payload.medical_package_item_id = formData.medical_package_item_id ?? null;
		payload.order_quantity = formData.order_qty ?? formData.item_quantity ?? null;

		return payload;
	}
}
