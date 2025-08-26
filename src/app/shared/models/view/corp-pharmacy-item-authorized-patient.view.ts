import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPharmacyItemAuthorizedPatient } from "../interfaces/http/ICorpPharmacyItemAuthorizedPatient";
import { IPermissionPatient } from "../interfaces/http/ICorpPharmacyItemAuthorizedPatient";
export class CorpPharmacyItemAuthorizedPatientViewModel extends ConcurrencyRequestV2 {
	patient_id: number;
	patient_uuid: number;
	patient_full_name: string;
	start_date: string;
	permission_control_id: number;
	user_details: IPermissionPatient[];

	static mapFromHttpModel(httpData: ICorpPharmacyItemAuthorizedPatient): CorpPharmacyItemAuthorizedPatientViewModel {
		const viewData = new CorpPharmacyItemAuthorizedPatientViewModel();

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
		viewData.is_active = httpData.is_active;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_full_name = httpData.patient_full_name;
		viewData.start_date = httpData.start_date;
		viewData.permission_control_id = httpData.permission_control_id;

		return viewData;
	}
}
