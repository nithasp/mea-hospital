import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { INutritionRawMaterialExpense } from "../interfaces/http/INutritionRawMaterialExpense";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class NutritionRawMaterialExpenseViewModel extends ConcurrencyRequestV2 {
  date: string;
  in_patient_no: number;
  cost_per_person: number;
  total_cost: number;

	static mapFromHttpModel(httpData: INutritionRawMaterialExpense): NutritionRawMaterialExpenseViewModel {
		const viewData = new NutritionRawMaterialExpenseViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.date = httpData.date;
    viewData.in_patient_no = httpData.in_patient_no;
    viewData.cost_per_person = httpData.cost_per_person;
    viewData.total_cost = httpData.in_patient_no * httpData.cost_per_person;

		return viewData;
	}
}
