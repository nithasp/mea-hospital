import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogIngredientItem extends IConcurrencyRequestV2 {
	ingredient_item_name: string;
	nutrition_value_list: ICorpCatalogNutritionValue[];
}

export interface ICorpCatalogNutritionValueList {
	nutrition_valuue: ICorpCatalogNutritionValue;
}

export interface ICorpCatalogNutritionValue extends IConcurrencyRequestV2 {
	nutrition_value_name: string;
}
