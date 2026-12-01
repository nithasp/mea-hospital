import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { INutritionMealPrepareSummary } from "../interfaces/http/INutritionMealPrepareSummary";

export class NutritionMealPrepareSummaryViewModel extends ConcurrencyRequestV2 {
	quantity: number;
	meal_group: string;
	nutrition_category: string;

	static mapFromHttpModel(httpData: INutritionMealPrepareSummary): NutritionMealPrepareSummaryViewModel {
		const viewData = new NutritionMealPrepareSummaryViewModel();
		viewData.quantity = httpData.quantity;
		viewData.meal_group = httpData.meal_group;
		viewData.nutrition_category = httpData.nutrition_category;

		return viewData;
	}
}
