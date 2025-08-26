import { formatDate } from "@shared/functions/date.functions";

import { RadiologyItemFormModel } from "../forms/corp-radiology-item.form";
import { CorpRadiologyItemMedicalCodeList, IPricing } from "../interfaces/http/ICorpRadiologyItem";

export class RadiologyItemPayload {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	keyword: Array<string>;
	modality_type: string;
	sub_category: string | number;
	start_date: string;
	end_date: string;
	income_type: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: {};
	order_confirm_text: string;
	order_confirm_text_status: string | boolean;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	account_code: number;
	active_status: string | boolean;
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
	conceal_result: string | boolean;
	required_form_status: string | boolean;
	category: number;
	modality_id: number;
	medical_code_list: CorpRadiologyItemMedicalCodeList[];
	diagnosis_list: CorpRadiologyItemMedicalCodeList[];
	pricing:IPricing;

	static mapFromFormModel(formData: RadiologyItemFormModel): RadiologyItemPayload {
		const payload = new RadiologyItemFormModel();
		payload.item_id = formData.item_id;
		payload.item_name_english = formData.item_name_english;
		payload.item_name_local = formData.item_name_local;
		payload.keyword = formData.keyword;
		payload.modality_type = formData.modality_type;
		payload.sub_category = formData.sub_category;
		payload.end_date = formData.end_date;
		payload.income_type = formData.income_type;
		payload.search_keyword = formData.search_keyword;
		payload.unit_english = formData.unit_english;
		payload.unit_local = formData.unit_local;
		payload.order_confirm_text = formData.order_confirm_text;
		payload.instruction_english = formData.instruction_english;
		payload.instruction_local = formData.instruction_local;
		payload.description_english = formData.description_english;
		payload.description_local = formData.description_local;
		payload.account_code = formData.account_code;
		payload.check_history_time_unit = formData.check_history_time_unit;
		payload.check_history_day = formData.check_history_day;
		payload.reference_code = formData.reference_code;
		payload.govt_name = formData.govt_name;
		payload.tmt = formData.tmt ?? [];
		payload.ahfs = formData.ahfs;
		payload.ucef_code = formData.ucef_code;
		payload.required_form = formData.required_form ?? [];
		payload.category = formData.category;
		payload.modality_id = formData.modality_id;
		payload.check_history = formData.check_history === true ? "Y" : "N";
		payload.active_status = formData.active_status === true ? "Y" : "N";
		payload.order_confirm_text_status = formData.order_confirm_text_status === true ? "Y" : "N";
		payload.required_form_status = formData.required_form_status === true ? "Y" : "N";
		payload.permission_control = formData.permission_control === true ? "Y" : "N";
		payload.commission = formData.commission === true ? "Y" : "N";
		payload.conceal_result = formData.conceal_result === true ? "Y" : "N";
		payload.doctor_fee = formData.doctor_fee === true ? "Y" : "N";
		payload.start_date = formatDate(formData.start_date, "DD-MM-YYYY");
		payload.medical_code_list = formData.medical_code_list ?? [];
		payload.medical_code_list = formData.medical_code_list;
		payload.diagnosis_list = formData.diagnosis_list;
		payload.is_active = Number(formData.active_status);
		
		payload.pricing = {
			opd_price: Number(formData.price),
			id: Number(formData.pricing_id)
		};
		return payload;
	}
}
