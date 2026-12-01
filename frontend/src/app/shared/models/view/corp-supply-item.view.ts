import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";
import { ICategory, ISubCategory } from "../interfaces/http/ICategory";
import { ICorpAccountCode } from "../interfaces/http/ICorpAccountCode";
import { ICorpCatalogUnit } from "../interfaces/http/ICorpCatalogUnit";
import { ICommonObject, ICorpSupplyItem, IPricing } from "../interfaces/http/ICorpSupplyItem";
import { ISupplyType } from "../interfaces/http/ISupplyType";
import { ITmt } from "../interfaces/http/ITmt";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { InventoryMasterInventoryItemViewModel } from "./inventory-master-inventory-item.view";

export class CorpSupplyItemViewModel extends ConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	start_date: string;
	default_quantity: number;
	maximum_quantity: number;
	account_code: ICorpAccountCode;
	check_history_day: number;
	check_history_time_unit: number;
	tmt: number[];
	dispensing_unit_english: number;
	dispensing_unit_local: number;
	ahfs: string;
	permission_control: boolean;
	category: number;
	sub_category: number;
	supply_type: string;
	last_updated: string;
	search_keyword: string[];
	tmt_obj: ITmt[];
	check_history_time_unit_obj: ICommonObject;
	dispensing_unit_english_obj: ICorpCatalogUnit;
	dispensing_unit_local_obj: ICorpCatalogUnit;
	category_obj: ICategory;
	sub_category_obj: ISubCategory;
	supply_type_obj: ISupplyType;
	images_obj: IBucketAttachment[];
	order_confirm_text_status: string;
	order_confirm_text: string;
	item_in_hospital: string;
	check_history: string;
	instruction: string;
	instruction_local: string;
	pricing:IPricing;
  inventory_item_info: InventoryMasterInventoryItemViewModel;

	static mapFromHttpModel(httpData: ICorpSupplyItem): CorpSupplyItemViewModel {
		let viewData = new CorpSupplyItemViewModel();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.item_id = httpData.item_id;
		viewData.item_name_english = httpData.item_name_english;
		viewData.item_name_local = httpData.item_name_local;
		viewData.search_keyword = httpData.search_keyword;
		viewData.account_code = httpData.account_code ?? {};
		viewData.start_date = httpData.start_date;
		viewData.default_quantity = httpData.default_quantity;
		viewData.maximum_quantity = httpData.maximum_quantity;
		viewData.dispensing_unit_english = httpData.dispensing_unit_english;
		viewData.dispensing_unit_local = httpData.dispensing_unit_local;
		viewData.permission_control = httpData?.permission_control == "Y";
		viewData.supply_type = httpData.supply_type;
		viewData.check_history_time_unit = httpData.check_history_time_unit;
		viewData.check_history_day = httpData.check_history_day;
		viewData.tmt = httpData.tmt;
		viewData.ahfs = httpData.ahfs;
		viewData.category = httpData.category;
		viewData.sub_category = httpData.sub_category;
		viewData.tmt_obj = httpData.tmt_obj ?? [];
		viewData.category_obj = httpData.category_obj ?? {};
		viewData.sub_category_obj = httpData.sub_category_obj ?? {};
		viewData.check_history_time_unit_obj = httpData.check_history_time_unit_obj ?? {};
		viewData.dispensing_unit_english_obj = httpData.dispensing_unit_english_obj ?? {};
		viewData.dispensing_unit_local_obj = httpData.dispensing_unit_local_obj ?? {};
		viewData.supply_type_obj = httpData.supply_type_obj ?? {};
		viewData.images_obj = httpData.images_obj ?? [];
		viewData.order_confirm_text_status = httpData.order_confirm_text_status;
		viewData.order_confirm_text = httpData.order_confirm_text;
		viewData.item_in_hospital = httpData.item_in_hospital;
		viewData.check_history = httpData.check_history;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.pricing = httpData.pricing ?? {}
    viewData.inventory_item_info = InventoryMasterInventoryItemViewModel.mapFromHttpModel(httpData.inventory_item_info ?? {});
    
		return viewData;
	}
}
