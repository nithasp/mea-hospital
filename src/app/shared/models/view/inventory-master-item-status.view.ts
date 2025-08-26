import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterItemStatus } from "../interfaces/http/IInventoryMasterItemStatus";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterItemStatusViewModel extends ConcurrencyRequestV2 {
	item_status_id: string;
	item_status_name: string;

	static mapFromHttpModel(httpData: IInventoryMasterItemStatus): InventoryMasterItemStatusViewModel {
		const viewData = new InventoryMasterItemStatusViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at,DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.item_status_id = httpData.item_status_id;
		viewData.item_status_name = httpData.item_status_name;

		return viewData;
	}
}
