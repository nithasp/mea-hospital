import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ICategory, ISubCategory } from "./ICategory";

import { ICorpAccountCode } from "./ICorpAccountCode";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";
import { CorpRadiologyItemMedicalCodeList } from "./ICorpRadiologyItem";
import { ITmt } from "./ITmt";

export interface ICorpServiceItem extends IConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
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
	check_history: string;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: string;
	commission: string;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	permission_control: string;
	required_form_status: string;
	procedure_category: number;
	sub_category: number;
	duration: number;
	duration_unit: number;
	tmt_obj: ITmt[];
	required_forms_obj: ICommonObject;
	unit_english_obj: ICorpCatalogUnit;
	unit_local_obj: ICorpCatalogUnit;
	duration_unit_obj: ICorpCatalogUnit;
	category_obj: ICategory;
	sub_category_obj: ISubCategory;
	diagnosis_obj: IDiagnosisObj[];
	check_history_time_unit_obj: ICommonObject;
	income_type: string;
	medical_code_list: CorpRadiologyItemMedicalCodeList[];
	diagnosis_list: CorpRadiologyItemMedicalCodeList[];
	is_procedure: number;
	is_dental: number;
	is_billing: number;
	pricing: ISerivcePricing;
}

export interface ICommonObject {
	id: number;
	name: string;
}

export interface IDiagnosisObj {
	medical_code_parent_obj: IMedicalCodeParentObj;
	medical_code_child_obj: IMedicalCodeChildObj;
}

export interface IMedicalCodeChildObj {
	id: number;
	code_id: string;
	english_name: string;
	regional_name?: string;
}

export interface IMedicalCodeParentObj {
	id: number;
	code_name: string;
	code_id: string;
}

export interface ISerivcePricing {
	id: number;
	opd_price: number;
}
