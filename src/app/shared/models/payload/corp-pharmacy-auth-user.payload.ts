import { CorpPharmacyItemPermissionControlFormModal } from "../forms/corp-pharmacy-item-permission-control.form";
import { ConcurrencyPayload } from "./concurrency.payload";
import { CorpPharmacyItemAuthorizedUserViewModel } from "../view/corp-pharmacy-item-authorized-user.view";
import { IPermissionUser } from "../interfaces/http/ICorpPharmacyItemAuthorizedUser";
import { formatDate } from "@shared/functions/date.functions";

export class CorpPharmacyPermissionUserPayload extends ConcurrencyPayload {
	permission_control_id: number;
	is_active: number;
	start_date: string | null;
	user_details: IPermissionUser[];

	static mapFromViewModel(
		viewData: CorpPharmacyItemAuthorizedUserViewModel,
		isActive: boolean
	): CorpPharmacyPermissionUserPayload {
		const payload = new CorpPharmacyPermissionUserPayload();

		payload.permission_control_id = viewData.permission_control_id;
		payload.is_active = viewData.is_active;
		payload.start_date = viewData.start_date ? formatDate(viewData.start_date) : "";
		payload.user_details = viewData.user_details;
		return payload;
	}
}
