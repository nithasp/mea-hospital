import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderSupplyFormModel } from "../forms/patient-order-supply.form";
import { formatDate } from "@shared/functions";

export class IpdOrderSheetSupplyPayload {
  doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: OrderTypeEnum |any;
	start_date_time: string;
	off_date_time: string | null;
	is_active: 1 | 0;
  note: string | null;
	order_item_id: number;
	supply_master: number;
	supply_type: number;
	supply_quantity: number;
	instruction: string;
	instruction_local: string;
	outlet: number;
	price: number;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: number;

	static mapFromFormModel(formData: PatientOrderSupplyFormModel): IpdOrderSheetSupplyPayload {
		const payload = new IpdOrderSheetSupplyPayload();
    if (formData.order_item_id) payload.order_item_id = formData.order_item_id;
    payload.doctor_uuid = formData.ipd_doctor_uuid;
		payload.is_on_behalf = formData.ipd_is_on_behalf;
		payload.type = formData.ipd_order_type?.id as OrderTypeEnum;
		payload.start_date_time = `${formatDate(formData.ipd_start_date, "DD-MM-YYYY")} ${formData.ipd_start_time}:00`;
		payload.off_date_time = formData.ipd_end_date
			? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
			: null;
		payload.is_active = 1;
    payload.note = formData.ipd_note;		payload.supply_master = formData.supply_master;
		payload.supply_type = formData.supply_type;
		payload.supply_quantity = formData.supply_quantity ?? 0;
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.outlet = formData.outlet;
		payload.price = formData.price;
		payload.order_reason = formData.order_reason;
		payload.order_alert = formData.order_alert;
		payload.order_item_status = formData.order_item_status;
		payload.unit_id = formData.unit_id;

		return payload;
	}
}
