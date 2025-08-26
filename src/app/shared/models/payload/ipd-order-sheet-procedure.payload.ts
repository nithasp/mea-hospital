import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderProcedureFormModel } from "../forms/patient-order-procedure.form";
import { formatDate } from "@shared/functions";

export class IpdOrderSheetProcedurePayload {
  doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: OrderTypeEnum | any;
	start_date_time: string;
	off_date_time: string | null;
	is_active: 1 | 0;
  note: string | null;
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

	static mapFromFormModel(formData: PatientOrderProcedureFormModel): IpdOrderSheetProcedurePayload {
		const payload = new IpdOrderSheetProcedurePayload();
		if (formData.order_item_id) payload.order_item_id = formData.order_item_id;
    payload.doctor_uuid = formData.ipd_doctor_uuid;
		payload.is_on_behalf = formData.ipd_is_on_behalf;
		payload.type = formData.ipd_order_type?.id as OrderTypeEnum;
		payload.start_date_time = `${formatDate(formData.ipd_start_date, "DD-MM-YYYY")} ${formData.ipd_start_time}:00`;
		payload.off_date_time = formData.ipd_end_date
			? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
			: null;
		payload.is_active = 1;
    payload.note = formData.ipd_note;
		payload.service_id = formData.procedure_id;
		payload.item_id = formData.order_item_id;
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction;
		payload.unit_id = formData.unit_id;
		payload.severity_id = formData.severity_id;
		payload.price = formData.price;
		payload.start_time = formData.start_time ?? "00:00";
		payload.duration = formData.duration ?? "00:00";
		payload.item_status = formData.item_status ?? "Start";
		payload.item_quantity = formData.item_quantity || 0;
		payload.staff_uuid = formData.staff_uuid;
		payload.staff_name = formData.staff_name;
		payload.order_reason = formData.order_reason;
		payload.order_alert = formData.order_alert;
		payload.start_date = formData.start_date;
		return payload;
	}
}
