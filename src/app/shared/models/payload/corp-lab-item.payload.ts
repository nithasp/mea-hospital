import { formatDate } from "@shared/functions/date.functions";

import {
	LabItemChoiceResultFormModel,
	LabItemFormModal,
	LabItemValueResultFormModel
} from "../forms/corp-lab-item.form";
import { IPricing } from "../interfaces/http/ICorpPharmacyItem";

export class LabItemPayload {
	id: number;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: string;
	unit_local: string;
	lab_class_id: number;
	lab_category: number;
	specimen_id: number;
	order_confirm_text: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	income_type: number;
	slp_code: number;
	start_date: string;
	end_date: string | null;
	active_status: string;
	time_unit: string;
	check_history: string;
	check_history_day: number;
	check_history_time_unit: number;
	doctor_fee: string;
	lis_code: string;
	reference_code: string;
	govt_name: string;
	tmt: string[];
	ahfs: string;
	ucef_code: string;
	required_form_status: string;
	required_form: string[];
	created_by: number;
	updated_by: number;
	is_active: number;
	notification_status: number;
	item_id: string;
	order_confirm_text_status: number;
	permission_control: string;
	commission: string;
	conceal_result: string;
	no_expiry: string;
	result_type: string;
	result_unit: number;
	updated_by_name: string;
	updated_at: string;
	lab_sub_category: string | number;
	blood_related: string;
	pricing:IPricing;
  lab_result?: LabResultPayload[];

	static mapFromFormModel(formData: LabItemFormModal): LabItemPayload {
		let payload: any = new LabItemPayload();
		payload = { ...formData };
		payload.income_type = 2;
		payload.check_history = formData.check_history === true ? "Y" : "N";
		payload.active_status = formData.active_status === true ? "Y" : "N";
		payload.order_confirm_text_status = formData.order_confirm_text_status === true ? "Y" : "N";
		payload.required_form_status = formData.required_form_status === true ? "Y" : "N";
		payload.permission_control = formData.permission_control === true ? "Y" : "N";
		payload.commission = formData.commission === true ? "Y" : "N";
		payload.conceal_result = formData.conceal_result === true ? "Y" : "N";
		payload.doctor_fee = formData.doctor_fee === true ? "Y" : "N";
		payload.start_date = formatDate(payload.start_date, "DD-MM-YYYY");
		payload.end_date = payload.end_date ? formatDate(payload.end_date, "DD-MM-YYYY") : null;
		payload.no_expiry = payload.no_expiry === true ? "Y" : "N";
		payload.lab_sub_category = null;
		payload.lab_sub_category = formData.lab_sub_category;
		payload.is_active = Number(formData.active_status);
		payload.blood_related = formData.blood_related === true ? "Y" : "N";
		payload.pricing = {
			opd_price: Number(formData.price),
			id: Number(formData.pricing_id)
		};

		delete payload.end_date;
		delete payload.created_at;
		delete payload.created_by;
		delete payload.updated_at;
		delete payload.updated_by;
		delete payload.price;
		return payload as LabItemPayload;
	}
}

export class LabResultPayload {
	patient_condition_id: number[];
	normal_range_low?: number;
	normal_range_high?: number;
	critical_range_low?: number;
	critical_range_high?: number;
	diff_value?: number;
	possible_value?: string[];
	abnormal_value?: string[];
	critical_value?: string[];
	lab_result_id?: number;

	static mapFromFormModel(formData: LabItemValueResultFormModel | LabItemChoiceResultFormModel): LabResultPayload {
		let payload = new LabResultPayload();
		payload = { ...formData };

		payload.normal_range_low = payload.normal_range_low && Number(payload.normal_range_low);
		payload.normal_range_high = payload.normal_range_high && Number(payload.normal_range_high);
		payload.critical_range_low = payload.critical_range_low && Number(payload.critical_range_low);
		payload.critical_range_high = payload.critical_range_high && Number(payload.critical_range_high);
		payload.diff_value = payload.diff_value && Number(payload.diff_value);
		return payload;
	}
}
