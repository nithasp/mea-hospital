import { formatLocalDateTime } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export interface IConcurrencyRequestV2CamelCaseViewModel {
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;
}

export class ConcurrencyRequestV2CamelCaseViewModel implements IConcurrencyRequestV2CamelCaseViewModel {
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;

	static mapFromHttpModel(httpData: ConcurrencyRequestV2) {
		const viewData: IConcurrencyRequestV2CamelCaseViewModel = new ConcurrencyRequestV2CamelCaseViewModel();

		viewData.id = httpData.id;
		viewData.isActive = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.createdAt = httpData.created_at ? formatLocalDateTime(httpData.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.createdBy = httpData.created_by ?? null;
		viewData.createdByName = httpData.created_by_name ?? null;
		viewData.updatedAt = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updatedBy = httpData.updated_by ?? null;
		viewData.updatedByName = httpData.updated_by_name ?? null;
		viewData.deletedAt = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.deletedBy = httpData.deleted_by ?? null;
		viewData.deletedByName = httpData.deleted_by_name ?? null;

		return viewData;
	}
}
