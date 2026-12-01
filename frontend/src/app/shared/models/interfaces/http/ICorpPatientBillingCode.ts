import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpPatientBillingCode extends IConcurrencyRequestV2 {
	code_id: string;
	english_name: string;
	condition_price_name: string;
	local_name: string;
	status: string;
	start_date_input: string;
	is_active: number;
	description: string;
	all_mark: object;
	sup_mark: string;
	catalog_price_name: string;
	condition_price: number;
	catalog_price?:number
}
