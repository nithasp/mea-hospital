import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { CorpCatalogCategoryViewModel, CorpCatalogSubCategoryViewModel } from "../view/corp-catalog-category.view";

interface ICorpSubCategoryForm {
	category_name: FormControl<string | null> | string | null;
	category_description: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
}

export class CorpCatalogSubCategoryFormModel implements ICorpSubCategoryForm {
	id?: number;
	category_name: string;
	category_description: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogSubCategoryViewModel): CorpCatalogSubCategoryFormModel {
		const formData = new CorpCatalogSubCategoryFormModel();
		formData.id = viewData.id;
		formData.category_name = viewData.category_name;
		formData.category_description = viewData.category_description;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

export class CorpCatalogSubCategoryForm implements ICorpSubCategoryForm {
	id = new FormControl<number | null>(null);
	category_name = new FormControl<string | null>(null);
	category_description = new FormControl<string | null>(null);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

interface ICorpCatalogCategoryForm {
	id: FormControl<number | null> | number | null;
	category_item_id: FormControl<string | null> | string | null;
	category_name: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	sub_category_list: FormArray<FormGroup<CorpCatalogSubCategoryForm>> | CorpCatalogSubCategoryFormModel[] | null;
	is_active: FormControl<number | null> | number | null;
}

export class CorpCatalogCategoryForm implements ICorpCatalogCategoryForm {
	id = new FormControl<number | null>(null);
	category_item_id = new FormControl<string | null>(null);
	category_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	sub_category_list = new FormArray<FormGroup<CorpCatalogSubCategoryForm>>([]);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogCategoryFormModel implements ICorpCatalogCategoryForm {
	id: number;
	category_item_id: string;
	category_name: string;
	sub_category_list: CorpCatalogSubCategoryFormModel[];
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogCategoryViewModel): CorpCatalogCategoryFormModel {
		const formData = new CorpCatalogCategoryFormModel();
		formData.id = viewData.id;
		formData.category_item_id = viewData.category_item_id;
		formData.category_name = viewData.category_name;
		formData.sub_category_list = viewData.sub_category_list;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
