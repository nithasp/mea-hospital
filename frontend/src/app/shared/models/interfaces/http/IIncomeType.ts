export interface IIncomeType {
	id: number;
	is_active: number;
	type: number[];
	json_column: string;
	sequence: string;
	sequence_code: number;
	code_id: number;
	english_name: string;
	regional_name: string;
	drg_income_group: string;
	sso_income_group_no: number;
	sso_income_group: string;
	chi_income_group: string;
	nk2_income_group: string;
	charge_item_income_group: string;
	ssn_income_group: string;
	int_income_group: string;
	type_name: Array<{ id: number; name: string }>;
	updated_at: string;
	updated_by: string;
	updated_by_name: string;
	reason?: string[];
	status?: string;
}
