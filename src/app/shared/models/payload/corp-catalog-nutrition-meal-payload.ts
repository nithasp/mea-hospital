import {
	CorpCatalogIngredientItemFormModel,
	CorpCatalogNutritionValueFormModel
} from "../forms/corp-catalog-nutrition-meal.form";

export class CorpCatalogIngredientItemPayload {
	id?: number;
	ingredient_item_name: string;
	nutrition_value_list: { nutrition_value_id: number; is_active: number }[];
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogIngredientItemFormModel): CorpCatalogIngredientItemPayload {
		const payload = new CorpCatalogIngredientItemPayload();
		payload.id = formData.id;
		payload.ingredient_item_name = formData.ingredient_item_name;
		payload.is_active = Number(formData.is_active);

		payload.nutrition_value_list = formData.nutrition_value_list.map(row => {
			row.is_active = Number(row.is_active);
			row.nutrition_value_id = String(row.id);

			return row;
		});

		if (!payload.id) delete payload.id;

		return payload;
	}
}

export class CorpCatalogNutritionValuePayload {
	id?: number;
	nutrition_value_name: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogNutritionValueFormModel): CorpCatalogNutritionValuePayload {
		const payload = new CorpCatalogNutritionValuePayload();
		payload.id = formData.id;
		payload.nutrition_value_name = formData.nutrition_value_name;
		payload.is_active = Number(formData.is_active);

		if (!payload.id) delete payload.id;

		return payload;
	}
}
