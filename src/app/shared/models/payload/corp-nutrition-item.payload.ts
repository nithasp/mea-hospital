import { formatDate } from "@shared/functions/date.functions";
import { CorpNutritionIngredientItemFormModel, CorpNutritionItemFormModel } from "../forms/corp-nutrition-item.form";

export class CorpNutritionItemPayload {
  item_id: string;
  item_name_english: string;
  unit_english_id: number;
  item_name_local: string;
  unit_local_id: number;
  search_keyword: string[];
  category_id: number;
  sub_category_id: number;
  total_calorie: number;
  halal_status: number;
  order_confirm_text: string;
  order_confirm_text_status: number;
  instruction_english: string;
  instruction_local: string;
  description_english: string;
  description_local: string;
  // nutrition_item_ingredient_list: IItemObject;
  room_grade_type: string;
  start_date: string;
  is_active: number;
  account_code_id: number;
  reference_code: string;
  tmt: string[];
  government_name: string;
  ahfs: string;
  ucef_code: string;

	static mapFromFormModel(formData: CorpNutritionItemFormModel): CorpNutritionItemPayload {
		let payload: any = new CorpNutritionItemPayload();
    payload = {...formData};
    payload.start_date = formatDate(payload.start_date, "DD-MM-YYYY");

		if (formData.id) payload.id = formData.id;
    payload.halal_status = Number(formData.halal_status);
    payload.order_confirm_text_status = Number(formData.order_confirm_text_status);
		payload.is_active = Number(formData.is_active);

		return payload as CorpNutritionItemPayload;
	}
}

export class CorpNutritionIngredientPayload {
  ingredient_id: number;
	quantity: number;
  calorie: number;
  unit_id: number;

  static mapFromModel(formData: CorpNutritionIngredientItemFormModel): CorpNutritionIngredientPayload {
    let payload: any = new CorpNutritionIngredientPayload();
    payload = { ...formData };
    payload.ingredient_id = payload.ingredient_id && Number(payload.ingredient_id);
    payload.quantity = payload.quantity && Number(payload.quantity);
    payload.calorie = payload.calorie && Number(payload.calorie);
    payload.unit_id = payload.unit_id && Number(payload.unit_id);
    return payload;
  }
}
