import { FormControl, Validators } from "@angular/forms";

import { InventoryMasterCompanyTypeViewModel } from "../view/inventory-master-company-type.view";

interface IInventoryMasterCompanyTypeForm {
	id: FormControl<number | null> | number | null;
	company_type_id: FormControl<number | null> | string | null;
	company_type_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterCompanyTypeForm implements IInventoryMasterCompanyTypeForm {
	id = new FormControl<number | null>(null);
	company_type_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	company_type_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterCompanyTypeFormModel {
	id: number;
	company_type_id: number;
	company_type_name: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterCompanyTypeViewModel): InventoryMasterCompanyTypeFormModel {
		const formData = new InventoryMasterCompanyTypeFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.company_type_id = viewData.company_type_id;
		formData.company_type_name = viewData.company_type_name;

		return formData;
	}
}
