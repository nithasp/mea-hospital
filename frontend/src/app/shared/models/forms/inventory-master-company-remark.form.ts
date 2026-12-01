import { FormControl, Validators } from "@angular/forms";

import { InventoryMasterCompanyRemarkViewModel } from "../view/inventory-master-company-remark";

interface IInventoryMasterCompanyRemarkForm {
	id: FormControl<number | null> | number | null;
	company_remark_id: FormControl<number | null> | string | null;
	company_remark_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterCompanyRemarkForm implements IInventoryMasterCompanyRemarkForm {
	id = new FormControl<number | null>(null);
	company_remark_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	company_remark_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterCompanyRemarkFormModel {
	id: number;
	company_remark_id: number;
	company_remark_name: string;
	is_active: number;

	static mapFromViewModel(viewData: InventoryMasterCompanyRemarkViewModel): InventoryMasterCompanyRemarkFormModel {
		const formData = new InventoryMasterCompanyRemarkFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.company_remark_id = viewData.company_remark_id;
		formData.company_remark_name = viewData.company_remark_name;
		return formData;
	}
}
