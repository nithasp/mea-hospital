export interface IHistoryLog {
	log_id: number;
	module: string;
	keyword: string;
	table_name: string;
	key_column_name: string;
	key_column_value: string;
	request_payload: IHistoryLogRequestPayload;
	mode: string;
	remarks: string;
	updated_at: string;
	updated_by: string;
}

export interface IHistoryLogRequestPayload {
	ref_id: number;
	code_id: number;
	sequence: string;
	sequence_code: number;
	english_name: string;
	regional_name: string;
	type: number[];
	type_name: Array<{ id: number; name: string }>;
	is_active: number;
	chi_income_group: string;
	drg_income_group: string;
	int_income_group: string;
	nk2_income_group: string;
	ssn_income_group: string;
	sso_income_group: string;
	sso_income_group_no: number;
	charge_item_income_group: string;
	created_by: string;
}
