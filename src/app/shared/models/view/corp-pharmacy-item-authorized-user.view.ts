import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPharmacyItemAuthorizedUser } from "../interfaces/http/ICorpPharmacyItemAuthorizedUser";
import { IPermissionUser } from "../interfaces/http/ICorpPharmacyItemAuthorizedUser";
export class CorpPharmacyItemAuthorizedUserViewModel extends ConcurrencyRequestV2 {
	staff_uuid: string;
	permission_control_id: number;
	staff_full_name: string;
	start_date: string;
	staff_type: string;
	department_uuid: string;
	department_name: string;
	medical_licenses: string;
	speciality: string[];
	user_details: IPermissionUser[];

	static mapFromHttpModel(httpData: ICorpPharmacyItemAuthorizedUser): CorpPharmacyItemAuthorizedUserViewModel {
		const viewData = new CorpPharmacyItemAuthorizedUserViewModel();

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.id = httpData.id;
		viewData.staff_uuid = httpData.staff_uuid;
		viewData.staff_full_name = httpData.staff_full_name;
		viewData.start_date = httpData.start_date;
		viewData.staff_type = httpData.staff_type;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.medical_licenses = httpData.medical_licenses;
		viewData.is_active = httpData.is_active;
		viewData.permission_control_id = httpData.permission_control_id;
		viewData.speciality = httpData.speciality;

		return viewData;
	}
}
