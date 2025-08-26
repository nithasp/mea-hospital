import { formatLocalDateTime } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterStockCategory } from "../interfaces/http/IInventoryMasterStockCategory";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class InventoryMasterStockCategoryViewModel extends ConcurrencyRequestV2 {
	override id: number;
	stock_category_id: number;
	stock_category_name: string;
	override is_active: number;

	static mapFromHttpModel(httpData: IInventoryMasterStockCategory): InventoryMasterStockCategoryViewModel {
		const viewData = new InventoryMasterStockCategoryViewModel();

		viewData.id = httpData.id;
		viewData.stock_category_id = httpData.stock_category_id;
		viewData.stock_category_name = httpData.stock_category_name;

		viewData.is_active = httpData.is_active;

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
