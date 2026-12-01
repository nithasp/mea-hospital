import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogIngredientItem, ICorpCatalogNutritionValue } from "../interfaces/http/ICorpCatalogNutritionMeal";

export class CorpCatalogIngredientItemModelView extends ConcurrencyRequestV2 {
	ingredient_item_name: string;
	nutrition_value_list: ICorpCatalogNutritionValue[];

	static mapFromHttpModel(httpData: ICorpCatalogIngredientItem): CorpCatalogIngredientItemModelView {
		const viewData = new CorpCatalogIngredientItemModelView();
		viewData.id = httpData.id;
		viewData.ingredient_item_name = httpData.ingredient_item_name;
		viewData.nutrition_value_list = httpData.nutrition_value_list;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class CorpCatalogNutritionValueModelView extends ConcurrencyRequestV2 {
	nutrition_value_name: string;

	static mapFromHttpModel(httpData: ICorpCatalogNutritionValue): CorpCatalogNutritionValueModelView {
		const viewData = new CorpCatalogNutritionValueModelView();
		viewData.id = httpData.id;
		viewData.nutrition_value_name = httpData.nutrition_value_name;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
