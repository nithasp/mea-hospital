import { LabResultModal } from "@shared/models/view/radiology-item.view";

import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { ICorpAccountCode } from "./ICorpAccountCode";
import { ICorpCatalogLabClass } from "./ICorpCatalogLabClass";
import { ICorpCatalogSpecimen } from "./ICorpCatalogSpecimen";

export interface CorpLabCatalogUnit {
	id: number;
	unit_english: string;
	unit_local: string;
}

export interface LabOrderItem {
	sequence: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	id: number;
}

interface ICommonObject {
	id: number;
	name: string;
}

export interface IPricing  {
	id?: number;
	opd_price?: number;
}

export interface ICorpLabItem extends IConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	lab_class: ICorpCatalogLabClass;
	specimen: ICorpCatalogSpecimen;
	order_confirm_text: string;
	order_confirm_text_status: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	account_code: ICorpAccountCode;
	start_date: string;
	active_status: string;
	time_unit: number;
	check_history: string;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: string;
	commission: string;
	lis_code: string;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	lab_result: LabResultModal[];
	lab_type: string;
	permission_control: string;
	conceal_result: string;
	required_form_status: string;
	result_type: string;
	result_unit: number;
	result_unit_obj: CorpLabCatalogUnit;
	lab_category: number;
	lab_sub_category: number;
	tmt_obj: [];
	required_forms_obj: ICommonObject;
	time_unit_obj: ICommonObject;
	unit_english_obj: CorpLabCatalogUnit;
	unit_local_obj: CorpLabCatalogUnit;
	check_history_time_unit_obj: ICommonObject;
	blood_related: string;
	pricing:IPricing;
}


