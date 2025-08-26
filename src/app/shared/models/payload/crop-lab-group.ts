import { formatDate } from "@shared/functions/date.functions";

import { LabGroupFromModal } from "../forms/corp-lab-group.form";
import { IPricing } from "../interfaces/http/ICorpPharmacyItem";

export class CropLabGroupPayload {
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: string;
	unit_local: string;
	lab_class_id: number;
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
	lab_items: Array<Number>;
	lab_sub_category: string | number;
	pricing: IPricing;

	static mapFromFormModel(formData: LabGroupFromModal): CropLabGroupPayload {
		let payload: any = new LabGroupFromModal();
		payload = { ...formData };
		payload.income_type = 2;
		payload.check_history = formData.check_history === true ? "Y" : "N";
		payload.active_status = formData.active_status === true ? "Y" : "N";
		payload.order_confirm_text_status = formData.order_confirm_text_status === true ? "Y" : "N";
		payload.required_form_status = formData.required_form_status === true ? "Y" : "N";
		payload.permission_control = formData.permission_control === true ? "Y" : "N";
		payload.commission = formData.commission === true ? "Y" : "N";
		payload.conceal_result = formData.conceal_result === true ? "Y" : "N";
		payload.start_date = formatDate(formData.start_date, "DD-MM-YYYY");
		payload.end_date = formData.end_date ? formatDate(formData.end_date, "DD-MM-YYYY") : null;
		payload.no_expiry = formData.no_expiry === true ? "Y" : "N";
		payload.doctor_fee = formData.doctor_fee === true ? "Y" : "N";
		payload.lab_sub_category = null;
		payload.lab_sub_category = formData.lab_sub_category;
		payload.is_active = formData.active_status === true ? 1 : 0;
		payload.pricing = {
			opd_price: Number(formData.price),
			id: Number(formData.pricing_id)
		};

		delete payload.end_date;
		delete payload.created_at;
		delete payload.created_by;
		delete payload.updated_at;
		delete payload.updated_by;
		return payload as CropLabGroupPayload;
	}
}
