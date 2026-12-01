import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterPONumberViewModel } from "../view/inventory-master-po-number.view";
import { NAME_REGEXP } from "@shared/constants/regexp";

interface IInventoryMasterPONumberForm {
	id: FormControl<number | null> | number | null;
  prefix: FormControl<string | null> | string | null;
	description: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterPONumberForm implements IInventoryMasterPONumberForm {
	id = new FormControl<number | null>(null);
	prefix = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)],
		nonNullable: true
	});
	description = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterPONumberFormModel {
	id: number;
	is_active: number;
  prefix: string;
	description: string;

	static mapFromViewModel(viewData: InventoryMasterPONumberViewModel): InventoryMasterPONumberFormModel {
		const formData = new InventoryMasterPONumberFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.prefix = viewData.prefix;
		formData.description = viewData.description;
		return formData;
	}
}
