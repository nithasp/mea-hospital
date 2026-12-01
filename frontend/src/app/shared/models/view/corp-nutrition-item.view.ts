import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpAccountCode } from "../interfaces/http/ICorpAccountCode";
import { ICorpNutritionItem, ITmtList } from "../interfaces/http/ICorpNutritionItem";

import { NutritionIngredientViewModel } from "./nutrition-ingredient.view";
import { IRoomInfo } from "../interfaces/http/IOrRoom";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

interface ICommonObject {
	id: number;
	name: string;
}

interface CategoryObj {
	category_name: string;
	category_item_id: string;
	id: number;
}

interface SubCategoryObj {
	category_description: string;
	category_name: string;
	id: number;
}

export interface CorpNutritionItemUnit {
	id: number;
	unit_english: string;
	unit_local: string;
}

export interface IngredientObj {
	id: number;
	ingredient_id: number;
	ingredient_name: string;
	quantity: number;
	unit: Unit;
	calorie: number;
	nutrition_value_list: NutritionValueList[];
}

export interface Unit {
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

export interface NutritionValueList {
	// created_at: string
	// updated_at: string
	// deleted_at: any
	// created_by: string
	// updated_by: string
	// deleted_by: any
	// created_by_name: any
	// updated_by_name: any
	// deleted_by_name: any
	id: number;
	nutrition_value_name: string;
}

export class CorpNutritionItemViewModel extends ConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english_id: number;
	unit_local_id: number;
	category_id: number;
	sub_category_id: number;
	total_calorie: number;
	halal_status: number;
	order_confirm_text: string;
	order_confirm_text_status: number;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	room_grade_type: string;
	room_type: number;
	start_date: string;
	override is_active: number;
	account_code_id: number;
	reference_code: string;
	tmt: string[];
	government_name: string;
	ahfs: string;
	ucef_code: string;
	nutrition_item_ingredient_list: NutritionIngredientViewModel[];
	// order_confirm_text: any;
	// order_confirm_text_status: any;
	tmt_obj: ITmtList[];
	required_forms_obj: ICommonObject;
	time_unit_obj: ICommonObject;
	unit_english_obj: CorpNutritionItemUnit;
	unit_local_obj: CorpNutritionItemUnit;
	account_code: ICorpAccountCode;
	category: CategoryObj;
	sub_category: SubCategoryObj;
	ingredient_list: Array<IngredientObj>;
	account_code_obj: ICorpAccountCode;
  room_type_obj: IRoomInfo;

	static mapFromHttpModel(httpData: ICorpNutritionItem): CorpNutritionItemViewModel {
		const viewData = new CorpNutritionItemViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.item_id = httpData.item_id;
		viewData.item_name_english = httpData.item_name_english;
		viewData.item_name_local = httpData.item_name_local;
		viewData.search_keyword = httpData.search_keyword;
		viewData.unit_english_id = httpData.unit_english_id;
		viewData.unit_local_id = httpData.unit_local_id;
		viewData.category_id = httpData.category_id;
		viewData.sub_category_id = httpData.sub_category_id;
		viewData.total_calorie = httpData.total_calorie;
		viewData.halal_status = httpData.halal_status;
		viewData.order_confirm_text = httpData.order_confirm_text;
		viewData.order_confirm_text_status = httpData.order_confirm_text_status;
		viewData.instruction_english = httpData.instruction_english;
		viewData.instruction_local = httpData.instruction_local;
		viewData.description_english = httpData.description_english;
		viewData.description_local = httpData.description_local;
		viewData.room_grade_type = httpData.room_grade_type;
		viewData.room_type = httpData.room_type;
		viewData.room_type_obj = httpData.room_type_obj;
		viewData.nutrition_item_ingredient_list = httpData.nutrition_item_ingredient_list ?? [];
		viewData.start_date = httpData.start_date;
		viewData.is_active = httpData.is_active;
		viewData.account_code_id = httpData.account_code_id;
		viewData.reference_code = httpData.reference_code;
		viewData.tmt = httpData.tmt;
		viewData.government_name = httpData.government_name;
		viewData.ahfs = httpData.ahfs;
		viewData.ucef_code = httpData.ucef_code;
		viewData.unit_english_obj = httpData.unit_english_obj ?? {};
		viewData.unit_local_obj = httpData.unit_local_obj ?? {};
		viewData.sub_category = httpData.sub_category_obj;
		viewData.category = httpData.category_obj;
		viewData.account_code = httpData.account_code ?? {};
		viewData.tmt_obj = httpData.tmt_obj;
		viewData.ingredient_list = httpData.ingredient_list;
		viewData.account_code_obj = httpData.account_code_obj;
		// viewData.order_confirm_text = httpData.order_confirm_text;
		// viewData.order_confirm_text_status =httpData.order_confirmation_text_status;
		return viewData;
	}
}
