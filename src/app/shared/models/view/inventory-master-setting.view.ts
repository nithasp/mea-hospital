import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterSetting } from "../interfaces/http/IInventoryMasterSetting";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterSettingViewModel extends ConcurrencyRequestV2 {
	value_number: number;
	value_double: number;
	message: string;
  module: string;
	type: string;

	static mapFromHttpModel(httpData: IInventoryMasterSetting): InventoryMasterSettingViewModel {
		const viewData = new InventoryMasterSettingViewModel();

		viewData.id = httpData.id;
		viewData.is_active = Number(httpData.is_active ?? 1);
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.value_number = httpData.value_number;
    viewData.value_double = httpData.value_double;
    viewData.message = httpData.message;
    viewData.module = httpData.module;
    viewData.type = httpData.type;
    
		return viewData;
	}
}
