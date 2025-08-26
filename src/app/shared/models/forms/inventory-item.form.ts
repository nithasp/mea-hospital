import { FormControl, FormGroup } from "@angular/forms";

import { InventoryItemViewModel } from "../view/inventory-item.view";

interface IInventoryItemForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryItemForm implements IInventoryItemForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class InventoryItemFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: InventoryItemViewModel): InventoryItemFormModel {
		const formData = new InventoryItemFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
