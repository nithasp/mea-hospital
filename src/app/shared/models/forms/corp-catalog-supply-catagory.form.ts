import { FormControl, Validators } from "@angular/forms";

interface ICategoryForm {
	category_name: FormControl<string | null> | string | null;
	is_catagory_active: FormControl<boolean | null> | string | null;
	// sub_categories: FormArray<FormGroup>;
}

// interface ISubCategoryForm {
// 	sub_category_name: FormControl<string | null>;
// 	description: FormControl<string | null>;
// 	is_active: FormControl<boolean | null>;
// }

// export class SubCategoryForm implements ISubCategoryForm {
// 	sub_category_name = new FormControl<string | null>(null, Validators.required);
// 	description = new FormControl<string | null>(null);
// 	is_active = new FormControl<boolean | null>(true);

// 	// Method to create a FormGroup for a sub-category
// 	toFormGroup(): FormGroup {
// 		return new FormGroup({
// 			sub_category_name: this.sub_category_name,
// 			description: this.description,
// 			is_active: this.is_active
// 		});
// 	}
// }

export class CategoryForm implements ICategoryForm {
	category_name = new FormControl<string | null>(null, Validators.required);
	is_catagory_active = new FormControl<boolean | null>(true);
	// sub_categories = new FormArray<FormGroup>([]);

	// toFormGroup(): FormGroup {
	// 	return new FormGroup({
	// 		category_name: this.category_name,
	// 		is_active: this.is_active,
	// 		sub_categories: this.sub_categories
	// 	});
	// }

	// addSubCategory(subCategoryForm: SubCategoryForm): void {
	// 	this.sub_categories.push(subCategoryForm.toFormGroup());
	// }
}

// If needed, a model class to map data to the form structure
export class CategoryFormModel {
	category_name: string;
	is_catagory_active: boolean;
	// sub_categories: SubCategoryForm[];

	static mapFromData(viewData: any): CategoryForm {
		const formData = new CategoryForm();
		formData.category_name.setValue(viewData.category_name);
		formData.is_catagory_active.setValue(viewData.is_catagory_active);

		return formData;
	}
}
