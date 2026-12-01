import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IMedicalCodeParent } from "../interfaces/http/IMedicalCodeParent";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class MedicalCodeParentViewModel {
	id: number;
	code_id: string;
	code_name: string;
	sequence: number;
	is_active: number;
	updated_at: string;
	updated_by: string;
	updated_by_name: string;

	static mapFromHttpModel(httpData: IMedicalCodeParent): MedicalCodeParentViewModel {
		const viewData = new MedicalCodeParentViewModel();
		viewData.id = httpData.id;
		viewData.code_id = httpData.code_id;
		viewData.code_name = httpData.code_name;
		viewData.sequence = httpData.sequence;
		viewData.is_active = httpData.is_active;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		return viewData;
	}
}
