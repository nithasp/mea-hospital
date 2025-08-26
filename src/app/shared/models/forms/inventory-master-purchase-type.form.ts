import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterPurchaseTypeViewModel } from "../view/inventory-master-purchase-type.view";

interface IInventoryMasterPurchaseTypeForm {
	id: FormControl<number | null> | number | null;
  purchase_type_id: FormControl<number | null> | string | null;
	purchase_type_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterPurchaseTypeForm implements IInventoryMasterPurchaseTypeForm {
	id = new FormControl<number | null>(null);
  purchase_type_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	purchase_type_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterPurchaseTypeFormModel {
	id: number;
	is_active: number;
  purchase_type_id: number;
	purchase_type_name: string;

	static mapFromViewModel(viewData: InventoryMasterPurchaseTypeViewModel): InventoryMasterPurchaseTypeFormModel {
		const formData = new InventoryMasterPurchaseTypeFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.purchase_type_id = viewData.purchase_type_id;
		formData.purchase_type_name = viewData.purchase_type_name;

		return formData;
	}
}
