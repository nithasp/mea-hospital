import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterPurchaseType } from "../interfaces/http/IInventoryMasterPurchaseType";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterPurchaseTypeViewModel extends ConcurrencyRequestV2 {
	purchase_type_id: number;
  purchase_type_name: string;

	static mapFromHttpModel(httpData: IInventoryMasterPurchaseType): InventoryMasterPurchaseTypeViewModel {
		const viewData = new InventoryMasterPurchaseTypeViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.purchase_type_id = httpData.purchase_type_id;
		viewData.purchase_type_name = httpData.purchase_type_name;

		return viewData;
	}
}
