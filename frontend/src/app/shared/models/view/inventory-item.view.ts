import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryItem } from "../interfaces/http/IInventoryItem";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryItemViewModel extends ConcurrencyRequestV2 {

	static mapFromHttpModel(httpData: IInventoryItem): InventoryItemViewModel {
		const viewData = new InventoryItemViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
