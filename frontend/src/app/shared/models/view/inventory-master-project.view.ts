import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterProject } from "../interfaces/http/IInventoryMasterProject";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterProjectViewModel extends ConcurrencyRequestV2 {
  project_id: number;
	project_name: string;

	static mapFromHttpModel(httpData: IInventoryMasterProject): InventoryMasterProjectViewModel {
		const viewData = new InventoryMasterProjectViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at,DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.project_id = httpData.project_id;
		viewData.project_name = httpData.project_name;

		return viewData;
	}
}
