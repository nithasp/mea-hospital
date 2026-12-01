import { FormControl, Validators } from "@angular/forms";

import { IncomeTypeViewModal } from "../view/income-type.view";

interface IIncomeTypeForm {
	is_active: FormControl<number | null> | number | null;
	type: FormControl<Array<number> | null> | Array<number> | null;
	sequence: FormControl<string | null> | string | null;
	sequence_code: FormControl<number | null> | number | null;
	code_id: FormControl<number | null> | number | null;
	regional_name: FormControl<string | null> | string | null;
	english_name: FormControl<string | null> | string | null;
	drg_income_group: FormControl<string | null> | string | null;
	sso_income_group_no: FormControl<number | null> | number | null;
	sso_income_group: FormControl<string | null> | string | null;
	chi_income_group: FormControl<string | null> | string | null;
	nk2_income_group: FormControl<string | null> | string | null;
	charge_item_income_group: FormControl<string | null> | string | null;
	ssn_income_group: FormControl<string | null> | string | null;
	int_income_group: FormControl<string | null> | string | null;
}

export class IncomeTypeForm implements IIncomeTypeForm {
	is_active = new FormControl<number | null>(1);
	type = new FormControl<Array<number> | null>(null);
	sequence = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(/^[0-9.()]+$/)],
		nonNullable: true
	});
	sequence_code = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(/^[0-9]+$/)],
		nonNullable: true
	});
	code_id = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(/^[0-9]+$/)],
		nonNullable: true
	});
	regional_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	english_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	drg_income_group = new FormControl<string | null>(null);
	sso_income_group_no = new FormControl<number | null>(null, { validators: [Validators.pattern(/^[0-9]+$/)] });
	sso_income_group = new FormControl<string | null>(null);
	chi_income_group = new FormControl<string | null>(null);
	nk2_income_group = new FormControl<string | null>(null);
	charge_item_income_group = new FormControl<string | null>(null);
	ssn_income_group = new FormControl<string | null>(null);
	int_income_group = new FormControl<string | null>(null);
}

export class IncomeTypeFormModel implements IIncomeTypeForm {
	is_active: number | null;
	type: Array<number> | null;
	sequence: string | null;
	sequence_code: number | null;
	code_id: number | null;
	regional_name: string | null;
	english_name: string | null;
	drg_income_group: string | null;
	sso_income_group_no: number | null;
	sso_income_group: string | null;
	chi_income_group: string | null;
	nk2_income_group: string | null;
	charge_item_income_group: string | null;
	ssn_income_group: string | null;
	int_income_group: string | null;

	static mapFromViewModel(viewData: IncomeTypeViewModal): IncomeTypeFormModel {
		const formData = new IncomeTypeFormModel();
		formData.is_active = viewData.is_active;
		formData.type = viewData.type_name?.length ? viewData.type_name.map(_v => _v.id) : [];
		formData.sequence = viewData.sequence;
		formData.sequence_code = viewData.sequence_code;
		formData.code_id = viewData.code_id;
		formData.regional_name = viewData.regional_name;
		formData.english_name = viewData.english_name;
		formData.drg_income_group = viewData.drg_income_group;
		formData.charge_item_income_group = viewData.charge_item_income_group;
		formData.ssn_income_group = viewData.ssn_income_group;
		formData.sso_income_group = viewData.sso_income_group;
		formData.sso_income_group_no = viewData.sso_income_group_no;
		formData.chi_income_group = viewData.chi_income_group;
		formData.nk2_income_group = viewData.nk2_income_group;
		formData.int_income_group = viewData.int_income_group;
		return formData;
	}
}
