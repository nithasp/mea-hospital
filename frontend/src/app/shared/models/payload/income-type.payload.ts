import { IncomeTypeFormModel } from "@shared/models/forms/income-type.form";

export class IncomeTypePayload {
	is_active: number | null;
	type: Array<number> | null;
	sequence: string | null;
	sequence_code: number | null;
	code_id: number | null;
	english_name: string | null;
	regional_name: string | null;
	drg_income_group: string | null;
	sso_income_group_no: number | null;
	sso_income_group: string | null;
	chi_income_group: string | null;
	nk2_income_group: string | null;
	charge_item_income_group: string | null;
	ssn_income_group: string | null;
	int_income_group: string | null;

	static mapFromFormModel(formData: IncomeTypeFormModel): IncomeTypePayload {
		const payload = new IncomeTypePayload();
		payload.is_active = Number(formData.is_active);
		payload.type = formData.type;
		payload.sequence = formData.sequence;
		payload.sequence_code = Number(formData.sequence_code);
		payload.code_id = formData.code_id;
		payload.english_name = formData.english_name;
		payload.regional_name = formData.regional_name;
		payload.drg_income_group = formData.drg_income_group;
		payload.sso_income_group_no = formData.sso_income_group_no;
		payload.sso_income_group = formData.sso_income_group;
		payload.chi_income_group = formData.chi_income_group;
		payload.nk2_income_group = formData.nk2_income_group;
		payload.charge_item_income_group = formData.charge_item_income_group;
		payload.ssn_income_group = formData.ssn_income_group;
		payload.int_income_group = formData.int_income_group;
		return payload;
	}
}
