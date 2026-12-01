import { ConcurrencyPayload } from "./concurrency.payload";
import { formatDate } from "@shared/functions/date.functions";
import { IPermissionPatient } from "../interfaces/http/ICorpPharmacyItemAuthorizedPatient";
import { CorpPharmacyItemAuthorizedPatientViewModel } from "../view/corp-pharmacy-item-authorized-patient.view";

export class CorpPharmacyPermissionPatientPayload extends ConcurrencyPayload {
	permission_control_id: number;
	is_active: number;
	start_date: string | null;
	end_date: string | null;
	user_details: IPermissionPatient[];

	static mapFromViewModel(
		viewData: CorpPharmacyItemAuthorizedPatientViewModel,
		isActive: boolean
	): CorpPharmacyPermissionPatientPayload {
		const payload = new CorpPharmacyPermissionPatientPayload();

		payload.permission_control_id = viewData.permission_control_id;
		payload.is_active = viewData.is_active;
		payload.start_date = viewData.start_date ? formatDate(viewData.start_date) : "";
		payload.user_details = viewData.user_details;
		return payload;
	}
}
