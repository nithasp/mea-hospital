import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpAccountCode } from "../interfaces/http/ICorpAccountCode";
import { ICorpCatalogUnit } from "../interfaces/http/ICorpCatalogUnit";
import { CorpRadiologyItemMedicalCodeList } from "../interfaces/http/ICorpRadiologyItem";
import {
	ICommonObject,
	ICorpServiceItem,
	IDiagnosisObj,
	ISerivcePricing,
} from "../interfaces/http/ICorpServiceItem";
import { ITmt } from "../interfaces/http/ITmt";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { ICategory, ISubCategory } from "../interfaces/http/ICategory";

export class CorpServiceItemViewModel extends ConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	order_confirm_text: string;
	order_confirm_text_status: string | boolean;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	account_code: ICorpAccountCode;
	start_date: string;
	check_history: string | boolean;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: string | boolean;
	commission: string | boolean;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	permission_control: string | boolean;
	required_form_status: string | boolean;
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
	is_billing:number;
	pricing: ISerivcePricing;

	static mapFromHttpModel(httpData: ICorpServiceItem): CorpServiceItemViewModel {
		const viewData = new CorpServiceItemViewModel();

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
		viewData.unit_english = httpData.unit_english;
		viewData.unit_local = httpData.unit_local;
		viewData.order_confirm_text = httpData.order_confirm_text;
		viewData.order_confirm_text_status = httpData?.order_confirm_text_status == "Y";
		viewData.instruction_english = httpData.instruction_english;
		viewData.instruction_local = httpData.instruction_local;
		viewData.description_english = httpData.description_english;
		viewData.description_local = httpData.description_local;
		viewData.account_code = httpData.account_code ?? {};
		viewData.start_date = httpData.start_date;
		viewData.check_history = httpData?.check_history == "Y";
		viewData.check_history_time_unit = httpData.check_history_time_unit;
		viewData.check_history_day = httpData.check_history_day;
		viewData.doctor_fee = httpData?.doctor_fee == "Y";
		viewData.commission = httpData?.commission == "Y";
		viewData.reference_code = httpData.reference_code;
		viewData.govt_name = httpData.govt_name;
		viewData.tmt = httpData.tmt;
		viewData.ahfs = httpData.ahfs;
		viewData.ucef_code = httpData.ucef_code;
		viewData.required_form = httpData.required_form;
		viewData.permission_control = httpData?.permission_control == "Y";
		viewData.required_form_status = httpData?.required_form_status == "Y";
		viewData.procedure_category = httpData.procedure_category;
		viewData.sub_category = httpData.sub_category;
		viewData.duration = httpData.duration;
		viewData.duration_unit = httpData.duration_unit;
		viewData.tmt_obj = httpData.tmt_obj ?? [];
		viewData.required_forms_obj = httpData.required_forms_obj ?? {};
		viewData.unit_english_obj = httpData.unit_english_obj ?? {};
		viewData.unit_local_obj = httpData.unit_local_obj ?? {};
		viewData.duration_unit_obj = httpData.duration_unit_obj ?? {};
		viewData.category_obj = httpData.category_obj ?? {};
		viewData.sub_category_obj = httpData.sub_category_obj ?? {};
		viewData.diagnosis_obj = httpData.diagnosis_obj ?? [];
		viewData.check_history_time_unit_obj = httpData.check_history_time_unit_obj ?? {};
		viewData.income_type = httpData.income_type;
		viewData.medical_code_list = httpData.medical_code_list;
		viewData.diagnosis_list = httpData.diagnosis_list;
		viewData.is_procedure = httpData.is_procedure;
		viewData.is_dental = httpData.is_dental;
		viewData.is_billing = httpData.is_billing;
		viewData.pricing = httpData.pricing ?? {};

		return viewData;
	}
}
