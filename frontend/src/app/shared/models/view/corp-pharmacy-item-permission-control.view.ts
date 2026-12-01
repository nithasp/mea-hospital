import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPharmacyItemPermissionControl } from "../interfaces/http/ICorpPharmacyItemPermissionControl";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class CorpPharmacyItemPermissionControlViewModel extends ConcurrencyRequestV2 {
	item_id: number;
	authorized_user: string | boolean;
	authorized_patient: string | boolean;
	authorized_payer_type: string | boolean;
	notify_unauthorized_user: string | boolean;
	type: string | null;

	static mapFromHttpModel(httpData: ICorpPharmacyItemPermissionControl): CorpPharmacyItemPermissionControlViewModel {
		const viewData = new CorpPharmacyItemPermissionControlViewModel();

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.id = httpData.id;
		viewData.item_id = httpData.item_id;
		viewData.authorized_user = httpData.authorized_user;
		viewData.authorized_patient = httpData.authorized_patient;
		viewData.authorized_payer_type = httpData.authorized_payer_type;
		viewData.notify_unauthorized_user = httpData.notify_unauthorized_user;
		viewData.type = httpData?.type;

		return viewData;
	}
}
