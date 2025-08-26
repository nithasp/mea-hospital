import { IHistoryLog, IHistoryLogRequestPayload } from "../interfaces/http/IHistoryLog";

export class HistoryLogViewModel {
	log_id: number;
	module: string;
	keyword: string;
	table_name: string;
	key_column_name: string;
	key_column_value: string;
	request_payload: HistoryLogRequestPayloadViewModel;
	mode: string;
	remarks: string;
	updated_at: string;
	updated_by: string;

	static mapFromHttpModel(httpData: IHistoryLog): HistoryLogViewModel {
		const viewData = new HistoryLogViewModel();

		viewData.log_id = httpData.log_id;
		viewData.module = httpData.module;
		viewData.keyword = httpData.keyword;
		viewData.table_name = httpData.table_name;
		viewData.key_column_name = httpData.key_column_name;
		viewData.key_column_value = httpData.key_column_value;
		viewData.request_payload = HistoryLogRequestPayloadViewModel.mapFromHttpModel(httpData.request_payload);
		viewData.mode = httpData.mode;
		viewData.remarks = httpData.remarks;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		return viewData;
	}
}

export class HistoryLogRequestPayloadViewModel {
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

	static mapFromHttpModel(httpData: IHistoryLogRequestPayload): HistoryLogRequestPayloadViewModel {
		const viewData = new HistoryLogRequestPayloadViewModel();

		viewData.ref_id = httpData.ref_id;
		viewData.code_id = httpData.code_id;
		viewData.sequence = httpData.sequence;
		viewData.sequence_code = httpData.sequence_code;
		viewData.english_name = httpData.english_name;
		viewData.regional_name = httpData.regional_name;
		viewData.type = httpData.type;
		viewData.type_name = httpData.type_name;
		viewData.is_active = httpData.is_active;
		viewData.chi_income_group = httpData.chi_income_group;
		viewData.drg_income_group = httpData.drg_income_group;
		viewData.int_income_group = httpData.int_income_group;
		viewData.nk2_income_group = httpData.nk2_income_group;
		viewData.ssn_income_group = httpData.ssn_income_group;
		viewData.sso_income_group = httpData.sso_income_group;
		viewData.sso_income_group_no = httpData.sso_income_group_no;
		viewData.charge_item_income_group = httpData.charge_item_income_group;
		viewData.created_by = httpData.created_by;

		return viewData;
	}
}
