import { formatLocalDateTime } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";

/**
 * @deprecated Import form `ConcurrencyRequestV2` instead.
 */
export interface IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;
}

export class ConcurrencyRequestV2ViewModel extends ConcurrencyRequestV2 {
	static mapFromHttpModel(httpData: ConcurrencyRequestV2) {
		const viewData: ConcurrencyRequestV2ViewModel = new ConcurrencyRequestV2ViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		return viewData;
	}
}
