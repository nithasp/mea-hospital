import { NutritionIngredientViewModel } from "@shared/models/view/nutrition-ingredient.view";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { CorpNutritionItemUnit } from "@shared/models/view/corp-nutrition-item.view";
import { ISubCategory } from "./ICategory";
import { INutritionCategory } from "./INutritionItemCategory";
import { ICorpAccountCode } from "./ICorpAccountCode";
import { IngredientObj } from "./ICorpIngredientItem";
import { ITmt } from "./ITmt";
import { IRoomInfo } from "./IOrRoom";
interface IItemObject {
	ingredient_id: number;
	quantity: number;
	calorie: number;
	unit_id: number;
}
export interface ICorpNutritionItem extends IConcurrencyRequestV2 {
	item_id: string;
  item_name_english: string;
  unit_english_id: number;
  item_name_local: string;
  unit_local_id: number;
  search_keyword: string[];
  category_id: number;
  sub_category_id: number;
  total_calorie: number,
  halal_status: number;
  order_confirm_text: string;
  order_confirm_text_status: number;
  instruction_english: string;
  instruction_local: string;
  description_english: string;
  description_local: string;
  nutrition_item_ingredient_list: NutritionIngredientViewModel[];
  room_grade_type: string;
  room_type: number;
  start_date: string;
  is_active: number;
  account_code_id: number;
  reference_code: string;
  tmt: string[];
  government_name: string;
  ahfs: string;
  ucef_code: string;
  unit_english_obj: CorpNutritionItemUnit;
	unit_local_obj: CorpNutritionItemUnit;
  category_obj: INutritionCategory;
	sub_category_obj: ISubCategory;
  account_code: ICorpAccountCode;
  tmt_obj: ITmtList[];  
  ingredient_list: Array<IngredientObj>;
  account_code_obj: ICorpAccountCode;
  room_type_obj: IRoomInfo;
  pricing:IPricing;
}

export interface ITmtList {
	tmt_name: string;
	id: number;
  is_active: number;
}

export interface INutritionItemSubCategory extends IConcurrencyRequestV2 {
	category_name: string;
	category_description: string;
	type: string;
	module: string;
}

export interface INutritionItemCategory extends IConcurrencyRequestV2 {
	category_item_id: string;
	category_name: string;
	type: string;
	module: string;
	sub_category_list: INutritionItemSubCategory[];
}

export interface IIngredientItem extends IConcurrencyRequestV2 {
	id: number;
	ingredient_id: string;
	ingredient_item_name: string;
	is_active: number;
	nutrition_value_list: NutritionValueList[];
}

export interface NutritionValueList extends IConcurrencyRequestV2 {
	id: number;
	nutrition_value: NutritionValue;
	is_active: number;
}

export interface NutritionValue extends IConcurrencyRequestV2 {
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
	is_active: number;
}
export interface IPricing  {
	id?: number;
	opd_price?: number;
}