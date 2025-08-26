import { IngredientObj } from "../interfaces/http/ICorpIngredientItem";

export class NutritionIngredientViewModel {
  id: number;
	ingredient_id: number;
	quantity: number;
	calorie: number;
	unit_id: number;
  unit: UnitModel;
  nutrition_value_list: Array<IngredientObj>
}

export class UnitModel {
  id: number;
}

export class NutritionIngredientsListModel {
  id: number;
  nutrition_value_name: string;
}
