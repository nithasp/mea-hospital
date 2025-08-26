import { FormControl, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions/date.functions";

import { CorpPatientBillingCodeViewModel } from "../view/corp-patient-billing-code.view";

interface ICorpPatientBillingCodeForm {
	id: FormControl<number | null> | number | null;
	code_id: FormControl<number | string | null> | number | string | null;
	code_name_en: FormControl<string | null> | string | null;
	code_name_th: FormControl<string | null> | string | null;
	condition_price: FormControl<string | null> | string | null;
	status: FormControl<string | boolean | null> | string | boolean | null;
	start_date: FormControl<string | null> | string | null;
	is_active?: FormControl<number | null> | number | null;
	description: FormControl<string | null> | string | null;
	catalog_price: FormControl<string | null> | string | null;
}

export class CorpPatientBillingCodeForm implements ICorpPatientBillingCodeForm {
	id = new FormControl<number | null>(null);
	code_id = new FormControl<number | string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	code_name_en = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	code_name_th = new FormControl<string | null>(null);
	condition_price = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	status = new FormControl<string | boolean | null>(null);
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
	description = new FormControl<string | null>(null);
	catalog_price = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class CorpPatientBillingCodeFormModal implements ICorpPatientBillingCodeForm {
	id: number;
	code_id: any;
	code_name_en: string;
	condition_price: string;
	code_name_th: string;
	status: any;
	start_date: string;
	is_active: number;
	description: string;
	catalog_price: any;

	static mapFromViewModel(viewData: CorpPatientBillingCodeViewModel): CorpPatientBillingCodeFormModal {
		let formData = new CorpPatientBillingCodeFormModal();
		formData.id = viewData.id;
		formData.code_id = viewData.code_id;
		formData.code_name_en = viewData.code_name_en;
		formData.condition_price = viewData.condition_price;
		formData.code_name_th = viewData.code_name_th;
		formData.status = viewData.status;
		formData.start_date = viewData.start_date;
		formData.is_active = viewData.is_active;
		formData.description = viewData.description;
		formData.catalog_price = viewData.catalog_price;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		return formData;
	}
}
