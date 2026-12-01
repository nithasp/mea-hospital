import { InsuranceManagementFormModel } from "../forms/insurance-management.form";
import { IContactDetailsList } from "../interfaces/http/IPayerType";

export class InsuranceManagementPayload {
	id?: number;
	is_active: number;
	company_id: string;
	tax_id: string;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: IContactDetailsList[];

	static mapFromFormModel(formData: InsuranceManagementFormModel): InsuranceManagementPayload {
		const payload = new InsuranceManagementPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.company_id = formData.company_id;
		payload.tax_id = formData.tax_id;
		payload.company_name = formData.company_name;
		payload.company_name_local = formData.company_name_local;
		payload.payment_detail = formData.payment_detail;
		payload.credit_term = formData.credit_term;
		payload.start_date = formData.start_date;
		payload.contact_details_list = formData.contact_details_list;

		return payload;
	}
}
