import { FormControl, Validators } from "@angular/forms";

import { MedicalCodeParentViewModel } from "../view/medical-code-parent.view";

interface IMedicalCodeParentForm {
	code_id: FormControl<string | null> | string | null;
	code_name: FormControl<string | null> | string | null;
	is_active?: FormControl<number | null> | number | null;
}

export class MedicalCodeParentForm implements IMedicalCodeParentForm {
	code_id = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	code_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	is_active = new FormControl<number | null>(1);
}

export class MedicalCodeParentFormModel implements IMedicalCodeParentForm {
	code_id: string | null;
	code_name: string | null;
	is_active: number | null;

	static mapFromViewModel(viewData: MedicalCodeParentViewModel): MedicalCodeParentFormModel {
		let formData = new MedicalCodeParentFormModel();
		formData.code_id = viewData.code_id;
		formData.code_name = viewData.code_name;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
