import { NutritionMealCatalogLayoutComponent } from "src/app/features/restricted-features/corporate-management/nutrition-meal-catalog/nutrition-meal-catalog-layout/nutrition-meal-catalog-layout.component";

import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP } from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { ITmtList } from "../interfaces/http/ICorpNutritionItem";
import { CorpNutritionItemViewModel, IngredientObj, NutritionValueList } from "../view/corp-nutrition-item.view";
import { IRoomInfo } from "@shared/models/interfaces/http/IOrRoom";


interface ICropNutritionIngredientList {
	ingredient_id: number | null;
	quantity: number | null;
	calorie: number | null;
	unit_id: number | null;
	nutrition_value_list: Array<any> | null;
	id: number | null;
}
interface ICorpNutritionItemForm {
	item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	unit_english_id: FormControl<number | null> | number | null;
	unit_local_id: FormControl<number | null> | number | null;
	category_id: FormControl<number | null> | number | null;
	sub_category_id: FormControl<number | null> | number | null;
	total_calorie: FormControl<number | null> | number | null;
	halal_status: FormControl<number | null> | number | null;
	order_confirm_text: FormControl<string | null> | string | null;
	order_confirm_text_status: FormControl<number | null> | number | null;
	instruction_english: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	description_english: FormControl<string | null> | string | null;
	description_local: FormControl<string | null> | string | null;
	room_grade_type: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
	account_code_id: FormControl<number | null> | number | null;
	reference_code: FormControl<string | null> | string | null;
	tmt: FormControl<string[] | null> | string[] | null;
	government_name: FormControl<string | null> | string | null;
	ahfs: FormControl<string | null> | string | null;
	ucef_code: FormControl<string | null> | string | null;
	nutrition_item_ingredient_list:
		| FormArray<FormGroup<CorpNutritionIngredientItemForm>>
		| ICropNutritionIngredientList[]
		| NutritionMealCatalogLayoutComponent;
}

interface ICorpIngredientItemForm {
	ingredient_id: FormControl<number | null> | number | null;
	quantity: FormControl<number | null> | number | null;
	calorie: FormControl<number | null> | number | null;
	unit_id: FormControl<number | null> | number | null;
	nutrition_value_list: FormControl<Array<any> | null>;
	id: FormControl<number | null> | number | null;
}

export class CorpNutritionItemForm implements ICorpNutritionItemForm {
	item_id = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)],
		nonNullable: true
	});
	item_name_english = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	item_name_local = new FormControl<string | null>(null);
	search_keyword = new FormControl<string[] | null>([]);
	unit_english_id = new FormControl<number | null>(null, { validators: [Validators.required] });
	unit_local_id = new FormControl<number | null>(null);
	category_id = new FormControl<number | null>(null);
	sub_category_id = new FormControl<number | null>(null);
	total_calorie = new FormControl<number | null>(null);
	halal_status = new FormControl<number | null>(null);
	order_confirm_text = new FormControl<string | null>(null);
	order_confirm_text_status = new FormControl<number | null>(null);
	instruction_english = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	description_english = new FormControl<string | null>(null);
	description_local = new FormControl<string | null>(null);
	room_grade_type = new FormControl<string | null>(null, { validators: [Validators.required] });
	room_type = new FormControl<number | null>(null);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), { validators: [Validators.required] });
	is_active = new FormControl<number | null>(null);
	account_code_id = new FormControl<number | null>(null);
	reference_code = new FormControl<string | null>(null);
	tmt = new FormControl<any[] | null>([]);
	tmt_obj = new FormControl<any[] | null>([]);
	government_name = new FormControl<string | null>(null);
	ahfs = new FormControl<string | null>(null);
	ucef_code = new FormControl<string | null>(null);
	nutrition_item_ingredient_list = new FormArray<FormGroup<CorpNutritionIngredientItemForm>>([]);
  room_type_obj = new FormControl<any | null>(null);
}
export class CorpNutritionIngredientItemForm implements ICorpIngredientItemForm {
	ingredient_id = new FormControl<number | null>(null,{ validators: [Validators.required], nonNullable: true });
	quantity = new FormControl<number | null>(null);
	calorie = new FormControl<number | null>(null);
	unit_id = new FormControl<number | null>(null);
	nutrition_value_list = new FormControl<Array<any> | null>(null);
	id = new FormControl<number | null>(null);
}

export class CorpNutritionItemFormModel implements ICorpNutritionItemForm {
	id: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english_id: number;
	unit_local_id: number;
	category_id: number | null;
	sub_category_id: number | null;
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
	is_active: number;
	account_code_id: number | null;
	reference_code: string;
	tmt: any[];
	tmt_obj: ITmtList[];
	government_name: string;
	ahfs: string;
	ucef_code: string;
	nutrition_item_ingredient_list: ICropNutritionIngredientList[];
	room_type_obj: any | null;
	// ingredient_list: Array<IngredientObj>;

	static mapFromViewModel(viewData: CorpNutritionItemViewModel): CorpNutritionItemFormModel {
		let formData = new CorpNutritionItemFormModel();
		formData.id = viewData.id;
		formData.item_id = viewData.item_id;
		formData.item_name_english = viewData.item_name_english;
		formData.item_name_local = viewData.item_name_local;
		formData.unit_english_id = viewData.unit_english_obj.id;
		formData.unit_local_id = viewData.unit_local_obj.id;
		formData.category_id = viewData.category ? viewData.category.id : null;
		formData.sub_category_id = viewData.sub_category ? viewData.sub_category.id : null;
		formData.total_calorie = viewData.total_calorie;
		formData.halal_status = viewData.halal_status;
		formData.order_confirm_text = viewData.order_confirm_text;
		formData.order_confirm_text_status = viewData.order_confirm_text_status;
		formData.instruction_english = viewData.instruction_english;
		formData.instruction_local = viewData.instruction_local;
		formData.description_english = viewData.description_english;
		formData.description_local = viewData.description_local;
		formData.room_grade_type = viewData.room_grade_type;
		formData.room_type = viewData.room_type;
		formData.start_date = viewData.start_date;
		formData.is_active = viewData.is_active;
		formData.account_code_id = viewData.account_code_obj ? viewData.account_code_obj.id : null;
		formData.reference_code = viewData.reference_code;
		formData.tmt = viewData.tmt_obj ? viewData.tmt_obj.map(tmt => tmt.id) : [];
		formData.search_keyword = viewData.search_keyword ?? [];
		formData.government_name = viewData.government_name;
		formData.ahfs = viewData.ahfs;
		formData.ucef_code = viewData.ucef_code;
		formData.nutrition_item_ingredient_list = viewData.nutrition_item_ingredient_list;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.room_type_obj = viewData.room_type_obj ?? null;
		// formData.search_keyword = viewData.search_keyword ?? [];
		return formData as CorpNutritionItemViewModel;
	}
}

export class CorpNutritionIngredientItemFormModel {
	id: number;
	ingredient_id: number;
	quantity: number;
	calorie: number;
	unit_id: number;
	nutrition_value_list: NutritionValueList[];

	static mapFromViewModel(viewData: IngredientObj): CorpNutritionIngredientItemFormModel {
		let formData: any = new CorpNutritionIngredientItemFormModel();

		formData.ingredient_id = viewData.ingredient_id;
		formData.quantity = viewData.quantity;
		formData.calorie = viewData.calorie;
		formData.unit_id = viewData.unit.id;
		formData.nutrition_value_list = viewData.nutrition_value_list;
		formData.id = viewData.id;
		return formData;
	}
}
