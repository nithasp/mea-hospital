import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IAdminssionCenterBookBed } from "../interfaces/http/IAdmissionCenterBookBed";

export class AdmissionCenterBookBedViewModel extends ConcurrencyRequestV2 {
	bed_id: number;
	note: string;

	static mapFromHttpModel(httpData: IAdminssionCenterBookBed): AdmissionCenterBookBedViewModel {
		const viewData = new AdmissionCenterBookBedViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.bed_id = httpData.bed_id;
		viewData.note = httpData.note;

		return viewData;
	}
}
