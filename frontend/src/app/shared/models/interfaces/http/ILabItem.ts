import { IPatientCondition } from "@shared/models/interfaces/http/IPatientCondition";
import { CropLabClass } from "./ICorpLabClass";
import { ICropSpecimen } from "./ICorpSpecimen";
import { ISlPCode } from "./ISlPCode";
import { ITmt } from "./ITmt";
import { ICorpAccountCode } from "./ICorpAccountCode";
import { ILabCategory } from "./ILabCategory";
import { ConcurrencyRequestV2 } from "@shared/models/computed-classes/concurrencyV2";
import { ISubCategory } from "./ICategory";
import { CorpLabCatalogUnit } from "./ICorpLabItem";

interface ICommonObject {
	id: number;
	name: string;
}

export interface ILabItem extends ConcurrencyRequestV2 {
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: string;
	unit_english_obj: CorpLabCatalogUnit;
	unit_local: string;
	unit_local_obj: CorpLabCatalogUnit;
	lab_class: CropLabClass;
	specimen: ICropSpecimen;
	lab_category: number;
	lab_category_obj: ILabCategory;
	sub_category: number;
	sub_category_obj: ISubCategory;
	lab_sub_category: ILabCategory;
	order_confirm_text: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	time_unit_obj: ICommonObject;
	income_type: number;
	slp_code: ISlPCode;
	account_code: ICorpAccountCode;
	start_date: string;
	end_date: string;
	active_status: string | boolean;
	time_unit: string;
	check_history: boolean | string;
	check_history_day: number;
	check_history_time_unit: number;
	check_history_time_unit_obj: ICommonObject;
	lis_code: string;
	reference_code: string;
	govt_name: string;
	tmt: string[];
	tmt_obj: ITmt;
	ahfs: string;
	ucef_code: string;
	required_form_status: string;
	required_form: Array<string>;
	notification_status: number;
	item_id: string;
	order_confirm_text_status: string | boolean;
	permission_control: string | boolean;
	doctor_fee: string | boolean;
	commission: string | boolean;
	conceal_result: string;
	no_expiry: string;
	result_type: string;
	result_unit: number;
	lab_result: ILabItemResult[];
	unit_english_name: string;
	unit_local_name: string;
	turnaround_time_name: string;
	check_history_time_name: string;
}

export class ILabItemResult {
	patient_condition_id: number[];
	patient_condition_obj: IPatientCondition;
	normal_range_low: number;
	normal_range_high: number;
	critical_range_low: number;
	critical_range_high: number;
	diff_value: number;
	possible_value: string[];
	abnormal_value: string[];
	critical_value: string[];
	lab_result_id: number;
}
