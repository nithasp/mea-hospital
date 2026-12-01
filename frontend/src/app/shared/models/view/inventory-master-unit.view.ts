import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterUnit } from "../interfaces/http/IInventoryMasterUnit";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterUnitViewModel extends ConcurrencyRequestV2 {
	unit_english: string;
	unit_local: string;
	type: string;
	module: string;
	static mapFromHttpModel(httpData: IInventoryMasterUnit): InventoryMasterUnitViewModel {
		const viewData = new InventoryMasterUnitViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.unit_english = httpData.unit_english;
		viewData.unit_local = httpData.unit_local;
		viewData.type = httpData.type;
		viewData.module = httpData.module;
    
		return viewData;
	}
}
