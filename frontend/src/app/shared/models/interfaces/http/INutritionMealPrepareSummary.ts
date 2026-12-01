import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface INutritionMealPrepareSummary extends IConcurrencyRequestV2 {
	quantity: number;
	meal_group: string;
	nutrition_category: string;
}
