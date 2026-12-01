import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterCategory, IInventoryMasterSubCategory } from "../interfaces/http/IInventoryMasterCategory";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class InventoryMasterCategoryViewModel extends ConcurrencyRequestV2 {
	category_item_id: string;
	category_name: string;
	type: string;
	module: string;
	sub_category_list: IInventoryMasterSubCategory[];

	static mapFromHttpModel(httpData: IInventoryMasterCategory): InventoryMasterCategoryViewModel {
		const viewData = new InventoryMasterCategoryViewModel();

    viewData.id = httpData.id;
		viewData.category_item_id = httpData.category_item_id;
		viewData.category_name = httpData.category_name;
		viewData.type = httpData.type;
		viewData.module = httpData.module;
		viewData.sub_category_list = httpData.sub_category_list;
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

export class InventoryMasterSubCategoryViewModel {
	id: number;
	category_name: string;
	category_description: string;
	type: string;
	module: string;
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: IInventoryMasterSubCategory): InventoryMasterSubCategoryViewModel {
		const viewData = new InventoryMasterSubCategoryViewModel();
		viewData.id = httpData.id;
		viewData.category_name = httpData.category_name;
		viewData.category_description = httpData.category_description;
		viewData.type = httpData.type;
		viewData.module = httpData.module;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
