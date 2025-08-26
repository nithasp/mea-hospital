import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterItemStatusViewModel } from "../view/inventory-master-item-status.view";

interface IInventoryMasterItemStatusForm {
	id: FormControl<number | null> | number | null;
	item_status_id: FormControl<string | null> | string | null;
	item_status_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterItemStatusForm implements IInventoryMasterItemStatusForm {
	id = new FormControl<number | null>(null);
	item_status_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	item_status_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterItemStatusFormModel {
	id: number;
	item_status_id: string;
	item_status_name: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterItemStatusViewModel): InventoryMasterItemStatusFormModel {
		const formData = new InventoryMasterItemStatusFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		formData.item_status_id = viewData.item_status_id;
		formData.item_status_name = viewData.item_status_name;

		return formData;
	}
}
