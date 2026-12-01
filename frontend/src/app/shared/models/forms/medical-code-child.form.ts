import { FormControl, Validators } from "@angular/forms";

import { MedicalCodeChildViewModal } from "../view/medical-code-child.view";

interface IMedicalCodeChildForm {
	id: FormControl<number | null> | number | null;
	code_id: FormControl<string | null> | string | null;
	master_code_id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	english_name: FormControl<string | null> | string | null;
	regional_name: FormControl<string | null> | string | null;
	keywords: FormControl<Array<any> | null> | Array<any> | null;
	large_category: FormControl<string | null> | string | null;
	medium_category: FormControl<string | null> | string | null;
	chronic_disease_id: FormControl<number | null> | number | null;
}

export class MedicalCodeChildForm implements IMedicalCodeChildForm {
	id = new FormControl<number | null>(null);
	code_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	master_code_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
	english_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	regional_name = new FormControl<string | null>(null);
	keywords = new FormControl<Array<any> | null>(null);
	large_category = new FormControl<string | null>(null);
	medium_category = new FormControl<string | null>(null);
	chronic_disease_id = new FormControl<number | null>(null);
}

export class MedicalCodeChildFormModal implements IMedicalCodeChildForm {
	id: number | null;
	master_code_id: number | null;
	code_id: string | null;
	is_active: number | null;
	english_name: string | null;
	regional_name: string | null;
	keywords: Array<any> | null;
	large_category: string | null;
	medium_category: string | null;
	chronic_disease_id: number | null;

	static mapFromViewModel(viewData: MedicalCodeChildViewModal): MedicalCodeChildFormModal {
		let formData = new MedicalCodeChildFormModal();
		formData.code_id = viewData.code_id;
		formData.is_active = viewData.is_active;
		formData.english_name = viewData.english_name;
		formData.regional_name = viewData.regional_name;
		formData.keywords = viewData.keywords;
		formData.large_category = viewData.large_category;
		formData.medium_category = viewData.medium_category;
		formData.chronic_disease_id = viewData.chronic_disease_id;
		return formData;
	}
}
