import { formatDate } from "@shared/functions/date.functions";

import { CorpPatientBillingCodeFormModal } from "../forms/corp-patient-billing-code.form";

export class CorpPatientBillingCodePayload {
	id?: number;
	code_id: any;
	english_name: string;
	condition_price: string;
	local_name: string;
	status: any;
	start_date_input: string;
	is_active: number;
	description: string;
	catalog_price: string;

	static mapFromFormModel(formData: CorpPatientBillingCodeFormModal): CorpPatientBillingCodePayload {
		const payload = new CorpPatientBillingCodePayload();

		if (formData.id) payload.id = formData.id;
		payload.code_id = formData.code_id;
		payload.english_name = formData.code_name_en;
		payload.local_name = formData.code_name_th;
		payload.condition_price = formData.condition_price;
		payload.start_date_input = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : "";
		payload.description = formData.description;
		payload.is_active = formData.is_active ? 1 : 0;
		if (formData.catalog_price) payload.catalog_price = formData.catalog_price;
		return payload;
	}
}
