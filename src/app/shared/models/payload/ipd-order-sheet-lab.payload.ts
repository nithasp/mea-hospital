import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderLabFormModel } from "../forms/patient-order-lab.form";
import { formatDate } from "@shared/functions";

export class IpdOrderSheetLabPayload {
  doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: OrderTypeEnum |any;
	start_date_time: string;
	off_date_time: string | null;
	is_active: 1 | 0;
  note: string | null;
	instruction: string;
	instruction_local: string;
	severity_id: number;
	lab_id: number;
	lab_class_id: number;
	lab_type: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	outlet_id: number;
	price: number;
	lab_specimen_id: number;

	static mapFromFormModel(formData: PatientOrderLabFormModel): IpdOrderSheetLabPayload {
		const payload = new IpdOrderSheetLabPayload();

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
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.severity_id = formData.severity_id;
		payload.lab_id = formData.lab_item_id;
		payload.lab_class_id = formData.lab_class_id;
		payload.lab_type = formData.lab_type;
		payload.order_item_status = formData.order_item_status;
		payload.turn_around_time = formData.turn_around_time;
		payload.turn_around_time_unit = formData.turn_around_time_unit;
		payload.outlet_id = formData.outlet_id;
		payload.price = formData.price;
		payload.lab_specimen_id = formData.lab_specimen_id;
		return payload;
	}
}
