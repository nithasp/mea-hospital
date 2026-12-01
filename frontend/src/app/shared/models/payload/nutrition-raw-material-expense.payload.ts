import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { NutritionRawMaterialExpenseFormModel } from "../forms/nutrition-raw-material-expense.form";
import { parseDate } from "@shared/functions";

export class NutritionRawMaterialExpensePayload {
	id?: number;
	is_active: number;
  date: string;
  in_patient_no: number;
  cost_per_person: number;

	static mapFromFormModel(formData: NutritionRawMaterialExpenseFormModel): NutritionRawMaterialExpensePayload {
		const payload = new NutritionRawMaterialExpensePayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.date = parseDate(formData.date, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT);
    payload.in_patient_no = formData.in_patient_no;
    payload.cost_per_person = formData.cost_per_person;

		return payload;
	}
}
