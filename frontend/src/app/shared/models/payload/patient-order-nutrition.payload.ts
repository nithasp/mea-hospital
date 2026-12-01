import { PatientOrderNutritionFormGroupModel } from "../forms/patient-order-nutrition.form";

export class PatientOrderNutritionPayload {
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

	static mapFromFormModel(formData: PatientOrderNutritionFormGroupModel): PatientOrderNutritionPayload {
		const payload = new PatientOrderNutritionPayload();

		if (formData.order_item_id) {
      payload.order_item_id = formData.order_item_id;
      payload.order_id = formData.order_id;
      payload.order_item_status = formData.order_item_status;
    }
    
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
