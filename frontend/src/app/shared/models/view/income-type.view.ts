import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IIncomeType } from "../interfaces/http/IIncomeType";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class IncomeTypeViewModal {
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

	static mapFromHttpModel(httpData: IIncomeType): IncomeTypeViewModal {
		const viewData = new IncomeTypeViewModal();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.json_column = httpData.json_column;
		viewData.type = httpData.type_name?.length ? httpData.type_name.map(_v => _v.id) : [];
		viewData.type_name = httpData.type_name;
		viewData.sequence = httpData.sequence;
		viewData.sequence_code = httpData.sequence_code;
		viewData.code_id = httpData.code_id;
		viewData.english_name = httpData.english_name;
		viewData.regional_name = httpData.regional_name;
		viewData.drg_income_group = httpData.drg_income_group;
		viewData.sso_income_group_no = httpData.sso_income_group_no;
		viewData.sso_income_group = httpData.sso_income_group;
		viewData.chi_income_group = httpData.chi_income_group;
		viewData.nk2_income_group = httpData.nk2_income_group;
		viewData.charge_item_income_group = httpData.charge_item_income_group;
		viewData.ssn_income_group = httpData.ssn_income_group;
		viewData.int_income_group = httpData.int_income_group;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		return viewData;
	}
}
