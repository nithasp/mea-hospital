import { FormControl, Validators } from "@angular/forms";

import { InventoryMasterBusinessCategoryViewModel } from "../view/inventory-master-business-category.view";

interface IInventoryMasterbusinessCategoryForm {
	id: FormControl<number | null> | number | null;
	business_category_id: FormControl<number | null> | string | null;
	business_category_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterbusinessCategoryForm implements IInventoryMasterbusinessCategoryForm {
	id = new FormControl<number | null>(null);
	business_category_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	business_category_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterBusinessCategoryFormModel {
	id: number;
	business_category_id: number;
	business_category_name: string;
	is_active: number;

	static mapFromViewModel(
		viewData: InventoryMasterBusinessCategoryViewModel
	): InventoryMasterBusinessCategoryFormModel {
		const formData = new InventoryMasterBusinessCategoryFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.business_category_id = viewData.business_category_id;
		formData.business_category_name = viewData.business_category_name;
    
		return formData;
	}
}
