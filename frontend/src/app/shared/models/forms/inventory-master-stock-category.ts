import { FormControl, Validators } from "@angular/forms";

import { InventoryMasterStockCategoryViewModel } from "../view/inventory-master-stock-category";

interface IInventoryMasterStockCategoryForm {
	id: FormControl<number | null> | number | null;
	stock_category_id: FormControl<number | null> | string | null;
	stock_category_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterStockCategoryForm implements IInventoryMasterStockCategoryForm {
	id = new FormControl<number | null>(null);
	stock_category_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	stock_category_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterStockCategoryFormModel {
	id: number;
	stock_category_id: number;
	stock_category_name: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterStockCategoryViewModel): InventoryMasterStockCategoryFormModel {
		const formData = new InventoryMasterStockCategoryFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.stock_category_id = viewData.stock_category_id;
		formData.stock_category_name = viewData.stock_category_name;
		return formData;
	}
}
