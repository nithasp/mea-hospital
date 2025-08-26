import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IMedicalCodeChild } from "../interfaces/http/IMedicalCodeChild";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class MedicalCodeChildViewModal {
	id: number;
	code_id: string;
	master_code_id: number;
	master_code_name?: string;
	is_active: number;
	english_name: string;
	regional_name: string;
	keywords: Array<any>;
	large_category: string;
	medium_category: string;
	chronic_disease_id: number;
	chronic_disease_name?: string;
	updated_at: string;
	updated_by: string;
	updated_by_name: string;
	reason?: string[];
	status?: string;

	static mapFormHttpModal(httpData: IMedicalCodeChild): MedicalCodeChildViewModal {
		let viewData = new MedicalCodeChildViewModal();
		viewData.id = httpData.id;
		viewData.code_id = httpData.code_id;
		viewData.master_code_id = httpData.master_code_id;
		viewData.master_code_name = httpData.master_code_name;
		viewData.is_active = httpData.is_active;
		viewData.english_name = httpData.english_name;
		viewData.regional_name = httpData.regional_name;
		viewData.keywords = httpData.keywords;
		viewData.large_category = httpData.large_category;
		viewData.medium_category = httpData.medium_category;
		viewData.chronic_disease_id = httpData.chronic_disease_id;
		viewData.chronic_disease_name = httpData.chronic_disease_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		return viewData;
	}
}
