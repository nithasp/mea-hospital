import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterSettingViewModel } from "../view/inventory-master-setting.view";

interface IInventoryMasterSettingForm {
	id: FormControl<number | null> | number | null;
	value_number: FormControl<number | null> | number | null;
	value_double: FormControl<number | null> | number | null;
	message: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterSettingForm implements IInventoryMasterSettingForm {
	id = new FormControl<number | null>(null);
	value_number = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(/^[0-9]+$/)],
		nonNullable: true
	});
	value_double = new FormControl<number | null>(null);
	message = new FormControl<string | null>(null);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterSettingFormModel {
	id: number;
	value_number: number;
	value_double: number;
	message: string;
  module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterSettingViewModel): InventoryMasterSettingFormModel {
		const formData = new InventoryMasterSettingFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.value_number = viewData.value_number;
		formData.value_double = viewData.value_double;
    formData.message = viewData.message;
		formData.module = viewData.module;
		formData.type = viewData.type;
		return formData;
	}
}
