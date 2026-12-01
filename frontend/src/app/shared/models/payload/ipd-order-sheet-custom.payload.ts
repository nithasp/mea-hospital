import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { IPatientOrderCustomFormInterface } from "../forms/patient-order-custom.form";
import { formatDate, formatLocalDate, formatTime } from "@shared/functions";

export class IpdOrderSheetCustomPayload {
	order_no: number | null;
	pre_order_no: number | null;
	special_request: string;
	nurse_uuid: string | null;
	doctor_uuid: string | null;
	type: number;
	start_date_time: string;
	end_date_time: string | null;
	severity: string | null;
	instruction: string | null;
	is_favourite: boolean;
	is_on_behalf: boolean;
  note:string|null;
  staff_uuid: string;
	staff_name: string;
  id: number;

	static mapFromFormModel(formData: IPatientOrderCustomFormInterface): IpdOrderSheetCustomPayload {
		const payload = new IpdOrderSheetCustomPayload();
    
		// if (formData.order_item_id) {
		// 	payload.order_item_id = formData.order_item_id;
		// 	payload.order_id = formData.order_id;
		// 	payload.order_item_status = formData.order_item_status;
		// }

		// payload.order_no = null;
		// payload.pre_order_no = null;
		payload.special_request = formData.request!;
		payload.nurse_uuid = formData.assigned_id;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.type = formData.order_type?.id as any;
		payload.start_date_time = `${formatLocalDate(formData.start_date as string, "DD-MM-YYYY")} ${formatTime(formData.start_time)}:00`;
		payload.end_date_time = formData.end_date
			? `${formatDate(formData.end_date, "DD-MM-YYYY")} ${formData.end_time ?? "00:00"}:00`
			: null;
		if (payload.end_date_time !== null) {
			try {
				if ((payload.end_date_time as string).includes('Invalid')) payload.end_date_time = null;
			} catch (error) {
				console.log(error);
			}
		}
		payload.severity = "Normal";
		payload.instruction = null;
		payload.is_favourite = false;
		payload.is_on_behalf = formData.is_on_behalf ?? false;
    payload.note=formData.note as any;
    payload.staff_uuid = formData.staff_uuid;
		payload.staff_name = formData.staff_name;
    payload.id = formData.order_item_id;

		return payload;
	}
}
