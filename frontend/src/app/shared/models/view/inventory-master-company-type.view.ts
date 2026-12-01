import { formatLocalDateTime } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterCompanyType } from "../interfaces/http/IInventoryMasterCompanyType";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class InventoryMasterCompanyTypeViewModel extends ConcurrencyRequestV2 {
	company_type_id: number;
	company_type_name: string;

	static mapFromHttpModel(httpData: IInventoryMasterCompanyType): InventoryMasterCompanyTypeViewModel {
		const viewData = new InventoryMasterCompanyTypeViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.company_type_id = httpData.company_type_id;
		viewData.company_type_name = httpData.company_type_name;

		return viewData;
	}
}
