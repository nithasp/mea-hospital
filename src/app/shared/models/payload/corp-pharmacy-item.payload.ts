import { formatDate } from "@shared/functions/date.functions";

import { CorpPharmacyItemFormModal } from "../forms/corp-pharmacy-item.form";
import { IPrescriptionTemplate, IPricing } from "../interfaces/http/ICorpPharmacyItem";

export class CorpPharmacyItemPayload {
	item_id: string;
	search_keyword: string[];
	item_name: string;
	item_name_local: string;
	generic_name: number[];
	generic_name_local: string[];
	trade_name: string;
	trade_name_local: string;
	indication: string;
	indication_local: string;
	special_note: string;
	special_note_local: string;
	description: string;
	description_local: string;
	pharmaceutical_properties: string;
	pharmaceutical_properties_local: string;
	item_source: string;
	strength: number;
	strength_unit: number;
	dosage_form: number;
	order_confirm_text: string;
	order_confirm_text_status: string;
	item_in_hospital: string;
	is_active: number;
	start_date: string | null;
	qr_code_refers_to: string;
	web_site_url: string;
	order_note: string;
	active_status_note: string;
	// todo
	prescription_templates: IPrescriptionTemplate;
	maximum_dispensing_quantity: number;
	maximum_duration: string;
	check_history: number;
	check_history_alert: number;
	check_history_status: string;
	check_history_unit: number;
	drug_category: number;
	drug_sub_category: number;
	drug_family: number;
	drug_type: number;
	drug_control_type: number;
	formulary_system: number;
	permission_control: string;
	had_status: string;
	had_dosage_description: string;
	due_status: string;
	due_form_name: string;
	pharmacokinetics: string | number;
	maximum_dispensing_unit: number;
	dispensing_unit: number;
	notify_ordering_person: string;
	child_minimum_age_unit: number;
	child_maximum_age_unit: number;
	child_status: string;
	child_min_age: number;
	child_max_age: number;
	sex: number;
	sex_status: string;
	g6pd: string;
	g6pd_status: string;
	pregnancy_and_lactation_status: string;
	alert_message: string;
	tmt: number[];
	ahfs: string;
	image_ids: number[];
	tmt_gp: string;
	tmt_tp: string;
	pricing:IPricing;

	static mapFromFormModel(formData: CorpPharmacyItemFormModal): CorpPharmacyItemPayload {
		const payload = new CorpPharmacyItemPayload();
		payload.item_id = formData.item_id;
		payload.search_keyword = formData.search_keyword;
		payload.item_name = formData.item_name;
		payload.item_name_local = formData.item_name_local;
		payload.generic_name = formData.generic_name;
		payload.generic_name_local = formData.generic_name_local;
		payload.trade_name = formData.trade_name;
		payload.trade_name_local = formData.trade_name_local;
		payload.indication = formData.indication;
		payload.indication_local = formData.indication_local;
		payload.special_note = formData.special_note;
		payload.special_note_local = formData.special_note_local;
		payload.description = formData.description;
		payload.description_local = formData.description_local;
		payload.pharmaceutical_properties = formData.pharmaceutical_properties;
		payload.pharmaceutical_properties_local = formData.pharmaceutical_properties_local;
		payload.item_source = formData.item_source.toString();
		payload.strength = formData.strength;
		payload.strength_unit = formData.strength_unit;
		payload.dosage_form = formData.dosage_form;
		payload.order_confirm_text = formData.order_confirm_text;
		payload.order_confirm_text_status = formData.order_confirm_text_status ? "Y" : "N";
		payload.item_in_hospital = formData.item_in_hospital ? "Y" : "N";
		payload.start_date = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : null;
		payload.qr_code_refers_to = formData.qr_code_refers_to;
		payload.web_site_url = formData.web_site_url;
		payload.order_note = formData.order_note ?? "";
		payload.is_active = Number(formData.is_active);
		payload.maximum_dispensing_quantity = formData.maximum_dispensing_quantity;
		payload.maximum_duration = formData.maximum_duration.toString();
		payload.check_history = formData.check_history;
		payload.check_history_alert = formData.check_history_alert;
		payload.check_history_status = formData.check_history_status ? "Y" : "N";
		payload.check_history_unit = formData.check_history_unit;
		payload.drug_category = formData.drug_category;
		payload.drug_sub_category = formData.drug_sub_category;
		payload.drug_family = formData.drug_family;
		payload.drug_type = formData.drug_type;
		payload.drug_control_type = formData.drug_control_type;
		payload.formulary_system = formData.formulary_system;
		payload.permission_control = formData.permission_control ? "Y" : "N";
		payload.had_status = formData.had_status ? "Y" : "N";
		payload.had_dosage_description = formData.had_dosage_description;
		payload.due_status = formData.due_status ? "Y" : "N";
		payload.due_form_name = formData.due_form_name;
		payload.pharmacokinetics = formData.pharmacokinetics;
		payload.maximum_dispensing_unit = formData.maximum_dispensing_unit;
		payload.notify_ordering_person = formData.notify_ordering_person;
		payload.child_minimum_age_unit = formData.child_minimum_age_unit;
		payload.child_maximum_age_unit = formData.child_maximum_age_unit;
		payload.child_status = formData.child_status ? "Y" : "N";
		payload.child_min_age = formData.child_min_age;
		payload.child_max_age = formData.child_max_age;
		payload.sex = formData.sex;
		payload.sex_status = formData.sex_status ? "Y" : "N";
		payload.g6pd_status = formData.g6pd_status ? "Y" : "N";
		payload.pregnancy_and_lactation_status = formData.pregnancy_and_lactation_status ? "Y" : "N";
		payload.alert_message = formData.alert_message;
		payload.ahfs = formData.ahfs;
		payload.image_ids = this.mapImageIds(formData);
		payload.tmt_gp = formData.tmt_gp;
		payload.tmt_tp = formData.tmt_tp;
		payload.active_status_note = formData.active_status_note ?? "";
		payload.prescription_templates = formData.prescription_templates;
		payload.prescription_templates.opd_prescription.dispense_every =
			payload.prescription_templates.opd_prescription.dispense_every ?? "";
		payload.prescription_templates.ipd_prescription.dispense_every =
			payload.prescription_templates.ipd_prescription.dispense_every ?? "";
			payload.pricing = {
				opd_price: Number(formData.price),
				id: Number(formData.pricing_id)
			};

		return payload;
	}
	static mapImageIds(formData: CorpPharmacyItemFormModal): number[] {
		const dueImage = formData.due_file?.length > 0 ? formData.due_file[0]?.id : null;
		const imageIds = formData.image_files?.map(image => image.id) || [];
		const QrId = formData.qr_file?.map(image => image.id) || [];
		const result = [];
		if (dueImage) {
			result.push(dueImage);
		}
		if (imageIds) {
			result.push(...imageIds);
		}
		if (QrId) {
			result.push(...QrId);
		}
		return result;
	}
}
