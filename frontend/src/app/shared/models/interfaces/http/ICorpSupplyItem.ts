import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IBucketAttachment } from "./IBucketAttachment";
import { ICategory, ISubCategory } from "./ICategory";
import { ICorpAccountCode } from "./ICorpAccountCode";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";
import { IInventoryMasterInventoryItem } from "./IInventoryMasterInventoryItem";
import { IInventoryItemInfo } from "./IInventoryStockBalance";
import { ISupplyType } from "./ISupplyType";
import { ITmt } from "./ITmt";

export interface ICorpSupplyItem extends IConcurrencyRequestV2 {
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
	permission_control: string;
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
  inventory_item_info: IInventoryMasterInventoryItem;
}

export interface ICommonObject {
	name: string;
	id: number;
}

export interface IPricing  {
	id?: number;
	opd_price?: number;
}
