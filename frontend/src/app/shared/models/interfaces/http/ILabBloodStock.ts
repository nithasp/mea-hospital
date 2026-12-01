import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ILabBloodStock extends IConcurrencyRequestV2 {
	bag_no: string;
	collected_date: string;
	expiry_date: string;
	stock_status: string;
	stock_note: string;
	disposed_reason: string;
	disposed_date: string;
	disposed_time: string;
	disposed_note: string;
	returned_note: string;
	blood_type: ILabBloodType;
	blood_group: ILabCommonObject;
	blood_rh_factor: ILabCommonObject;
	bag_type: ILabCommonObject;
}

export interface ILabCommonObject {
	name: string;
	id: number;
}

export interface ILabBloodType {
	search_keyword: string;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	id: number;
}
