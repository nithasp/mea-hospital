import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import {
	CorpCatalogIngredientItemModelView,
	CorpCatalogNutritionValueModelView
} from "../view/corp-catalog-neutrition-meal.view";

interface ICorpCatalogIngredientItemForm {
	id?: FormControl<number | null> | number | null;
	ingredient_item_name: FormControl<string | null> | string | null;
	nutrition_value_list: FormArray<FormGroup<CorpCatalogNutritionValueForm>> | INutritionValueListLocal[] | null;
}

interface INutritionValueListLocal {
	nutrition_value: CorpCatalogNutritionValueFormModel;
}

export class CorpCatalogIngredientItemForm implements ICorpCatalogIngredientItemForm {
	id = new FormControl<number | null>(null);
	ingredient_item_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	nutrition_value_list = new FormArray<FormGroup<CorpCatalogNutritionValueForm>>([]);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogIngredientItemFormModel implements ICorpCatalogIngredientItemForm {
	id?: number;
	ingredient_item_name: string;
	is_active: number;
	nutrition_value_list: any[];

	static mapFromViewModel(viewData: CorpCatalogIngredientItemModelView): CorpCatalogIngredientItemFormModel {
		const formData = new CorpCatalogIngredientItemFormModel();
		formData.id = viewData.id;
		formData.ingredient_item_name = viewData.ingredient_item_name;
		formData.nutrition_value_list = viewData.nutrition_value_list;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

interface ICorpCatalogNutritionValueForm {
	id?: FormControl<number | null> | number | null;
	nutrition_value_name: FormControl<string | null> | string | null;
}

export class CorpCatalogNutritionValueForm implements ICorpCatalogNutritionValueForm {
	id = new FormControl<number | null>(null);
	nutrition_value_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogNutritionValueFormModel implements ICorpCatalogNutritionValueForm {
	id: number;
	nutrition_value_name: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogNutritionValueModelView): CorpCatalogNutritionValueFormModel {
		const formData = new CorpCatalogNutritionValueFormModel();
		formData.id = viewData.id;
		formData.nutrition_value_name = viewData.nutrition_value_name;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
