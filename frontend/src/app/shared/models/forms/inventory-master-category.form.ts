import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterCategoryViewModel, InventoryMasterSubCategoryViewModel } from "../view/inventory-master-category.view";

interface IInventoryMasterSubCategoryForm {
	category_name: FormControl<string | null> | string | null;
	category_description: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
}

export class InventoryMasterSubCategoryForm implements IInventoryMasterSubCategoryForm {
	id = new FormControl<number | null>(null);
	category_name = new FormControl<string | null>(null);
	category_description = new FormControl<string | null>(null);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterSubCategoryFormModel implements IInventoryMasterSubCategoryForm {
	id?: number;
	category_name: string;
	category_description: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterSubCategoryViewModel): InventoryMasterSubCategoryFormModel {
		const formData = new InventoryMasterSubCategoryFormModel();
		formData.id = viewData.id;
		formData.category_name = viewData.category_name;
		formData.category_description = viewData.category_description;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}

interface IInventoryMasterCategoryForm {
	id: FormControl<number | null> | number | null;
	category_item_id: FormControl<string | null> | string | null;
	category_name: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	sub_category_list: FormArray<FormGroup<InventoryMasterSubCategoryForm>> | InventoryMasterSubCategoryFormModel[] | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterCategoryForm implements IInventoryMasterCategoryForm {
	id = new FormControl<number | null>(null);
	category_item_id = new FormControl<string | null>(null);
	category_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	sub_category_list = new FormArray<FormGroup<InventoryMasterSubCategoryForm>>([]);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterCategoryFormModel {
	id: number;
	category_item_id: string;
	category_name: string;
	sub_category_list: InventoryMasterSubCategoryFormModel[];
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterCategoryViewModel): InventoryMasterCategoryFormModel {
		const formData = new InventoryMasterCategoryFormModel();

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
