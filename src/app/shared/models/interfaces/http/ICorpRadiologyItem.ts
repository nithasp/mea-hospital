import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ISubCategory } from "./ICategory";
import { ICorpAccountCode } from "./ICorpAccountCode";
import { ILabCategory } from "./ILabCategory";
import { IModalityType } from "./IModalityType";
import { IRequiredForm } from "./IRequiredForm";
import { ITmt } from "./ITmt";

export interface ICorpRadiologyItem extends IConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	keyword: Array<string>;
	modality_type: string;
	end_date: string;
	income_type: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	order_confirm_text: string;
	order_confirm_text_status: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	account_code: ICorpAccountCode;
	start_date: string;
	active_status: string;
	check_history: string;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: string;
	commission: string;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	tmt_obj: ITmt;
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	is_active: number;
	permission_control: string;
	conceal_result: string;
	required_form_status: string;
	category: number;
	sub_category: number;
	modality_id: number;
	required_forms_obj: IRequiredForm;
	modality_obj: IModalityType;
	category_obj: ILabCategory;
	sub_category_obj: ISubCategory;
	diagnosis_obj: CorpRadiologyItemMedicalCodeList[];
	medical_code_list: CorpRadiologyItemMedicalCodeList[];
	check_history_time_unit_obj: CorpRadiologyItemCheckHistoryTimeUnit;
	unit_local_obj: CorpRadiologyItemUnit;
	unit_english_obj: CorpRadiologyItemUnit;
	type: string;
	diagnosis_list: CorpRadiologyItemMedicalCodeList[];
	pricing:IPricing;
}

export interface CorpRadiologyItemMedicalCodeList {
	medical_code_parent_id: number;
	medical_code_child_id: number[];
}

export interface CorpRadiologyItemDiagnosis {
	medical_code_parent_obj: CorpRadiologyItemDiagnosisMedicalCode;
	medical_code_child_obj: CorpRadiologyItemDiagnosisMedicalCode;
}

export interface CorpRadiologyItemDiagnosisMedicalCode {
	id: number;
	code_id: string;
	english_name: string;
}
export interface CorpRadiologyItemCheckHistoryTimeUnit {
	id: number;
	name: string;
}

export interface CorpRadiologyItemUnit {
	id: number;
	unit_english: string;
	unit_local: string;
}

export interface IPricing  {
	id?: number;
	opd_price?: number;
}