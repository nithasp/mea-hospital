import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface IngredientObj extends IConcurrencyRequest {
	id: number;
	ingredient_id: number;
	ingredient_name: string;
	quantity: number;
	unit: Unit;
	calorie: number;
	nutrition_value_list: NutritionValueList[];
}

export interface Unit extends IConcurrencyRequest {
	created_at: string;
	updated_at: string;
	deleted_at: any;
	created_by: string;
	updated_by: string;
	deleted_by: any;
	created_by_name: any;
	updated_by_name: any;
	deleted_by_name: any;
	id: number;
	module: string;
	type: string;
	unit_local: string;
	unit_english: string;
	is_active: number;
}

export interface NutritionValueList extends IConcurrencyRequest {
	created_at: string;
	updated_at: string;
	deleted_at: any;
	created_by: string;
	updated_by: string;
	deleted_by: any;
	created_by_name: any;
	updated_by_name: any;
	deleted_by_name: any;
	id: number;
	nutrition_value_name: string;
}
