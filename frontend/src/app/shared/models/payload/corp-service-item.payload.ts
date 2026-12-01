import { formatDate } from "@shared/functions/date.functions";

import { CorpServiceItemFormModel } from "../forms/corp-service-item.form";
import { CorpRadiologyItemMedicalCodeList } from "../interfaces/http/ICorpRadiologyItem";

export class CorpServiceItemPayload {
	id?: number;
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
	account_code: number | null;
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
	required_form_status: string;
	permission_control: string;
	procedure_category: number;
	sub_category: number;
	duration: number;
	duration_unit: number;
	medical_code_list: CorpRadiologyItemMedicalCodeList[];
	diagnosis_list: CorpRadiologyItemMedicalCodeList[];
	is_active: number;
	is_procedure: number;
	is_dental: number;
	is_billing:number;
	pricing: { id: number; opd_price: number };

	static mapFromFormModel(formData: CorpServiceItemFormModel): CorpServiceItemPayload {
		const payload = new CorpServiceItemPayload();

		payload.id = formData.id;
		payload.item_id = formData.item_id;
		payload.item_name_english = formData.item_name_english;
		payload.item_name_local = formData.item_name_local;
		payload.search_keyword = formData.search_keyword ?? [];
		payload.unit_english = formData.unit_english;
		payload.unit_local = formData.unit_local;
		payload.order_confirm_text = formData.order_confirm_text;
		payload.order_confirm_text_status = !!formData.order_confirm_text_status ? "Y" : "N";
		payload.instruction_english = formData.instruction_english;
		payload.instruction_local = formData.instruction_local;
		payload.description_english = formData.description_english;
		payload.description_local = formData.description_local;
		payload.account_code = formData.account_code;
		payload.start_date = formatDate(formData.start_date, "DD-MM-YYYY");
		payload.is_active = Number(formData.is_active);
		payload.check_history = !!formData.check_history ? "Y" : "N";
		payload.check_history_time_unit = formData.check_history_time_unit;
		payload.check_history_day = formData.check_history_day;
		payload.doctor_fee = !!formData.doctor_fee ? "Y" : "N";
		payload.commission = !!formData.commission ? "Y" : "N";
		payload.reference_code = formData.reference_code;
		payload.govt_name = formData.govt_name;
		payload.tmt = formData.tmt ?? [];
		payload.ahfs = formData.ahfs;
		payload.ucef_code = formData.ucef_code;
		payload.required_form = formData.required_form ?? [];
		payload.required_form_status = !!formData.required_form_status ? "Y" : "N";
		payload.permission_control = !!formData.permission_control ? "Y" : "N";
		payload.procedure_category = formData.procedure_category;
		payload.sub_category = formData.sub_category;
		payload.duration = formData.duration;
		payload.duration_unit = formData.duration_unit;
		payload.medical_code_list = formData.medical_code_list ?? [];
		payload.is_procedure = Number(formData.is_procedure);
		payload.is_dental = Number(formData.is_dental);
		payload.is_billing = Number(formData.is_billing);
		payload.pricing = {
			opd_price: Number(formData.pricing),
			id: Number(formData.pricing_id)
		};

		if (!payload?.id) delete payload.id;

		return payload;
	}
}
