import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderNutritionFormGroupModel } from "../forms/patient-order-nutrition.form";
import { formatDate } from "@shared/functions";

export class IpdOrderSheetNutritionPayload {
  doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: OrderTypeEnum |any;
	start_date_time: string;
	off_date_time: string | null;
	is_active: 1 | 0;
  note: string | null;
	order_item_id?: number;
	order_id?: number;
	nutrition_item: number;
	meal_group: number;
	meal_sub_group: number;
	instruction: string;
	order_item_status: string;
	quantity: number;
	price: number;
  station_uuid?: string;
  station_name?: string;
  department_name?: string;

	static mapFromFormModel(formData: PatientOrderNutritionFormGroupModel): IpdOrderSheetNutritionPayload {
		const payload = new IpdOrderSheetNutritionPayload();

		if (formData.order_item_id) {
      payload.order_item_id = formData.order_item_id;
      payload.order_id = formData.order_id;
      payload.order_item_status = formData.order_item_status;
    }
    payload.doctor_uuid = formData.ipd_doctor_uuid;
		payload.is_on_behalf = formData.ipd_is_on_behalf;
		payload.type = formData.ipd_order_type?.id as OrderTypeEnum;
		payload.start_date_time = `${formatDate(formData.ipd_start_date, "DD-MM-YYYY")} ${formData.ipd_start_time}:00`;
		payload.off_date_time = formData.ipd_end_date
			? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
			: null;
		payload.is_active = 1;
    payload.note = formData.ipd_note;
    payload.nutrition_item = formData.nutrition_item;
    payload.meal_group = formData.meal_group;
    payload.meal_sub_group = formData.meal_sub_group;
    payload.instruction = formData.instruction;
    payload.quantity = formData.quantity ?? 0;
    payload.price = formData.price;
    payload.station_uuid = formData.station_uuid;
    payload.station_name = formData.station_name;
    payload.department_name = formData.department_name;

		return payload;
	}
}
