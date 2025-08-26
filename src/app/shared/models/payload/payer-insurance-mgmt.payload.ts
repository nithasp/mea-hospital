import { formatDate } from "@shared/functions/date.functions";
import { InsuranceManagementFormModel } from "../forms/insurance-management.form";
import { IContactDetailsList } from "../interfaces/http/IPayerType";

export class PayerInsuranceMgtItemPayload {
	id?: number;
	is_active: number;
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string | null;
	contact_details_list: IContactDetailsList[];
	head_quarters: any;
	business_office: any;
	invoice_address: any;

	static mapFromFormModel(formData: InsuranceManagementFormModel): PayerInsuranceMgtItemPayload {
		const payload = new PayerInsuranceMgtItemPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.company_id = formData.company_id;
		payload.tax_id = formData.tax_id;
		payload.company_name = formData.company_name;
		payload.company_name_local = formData.company_name_local;
		payload.payment_detail = formData.payment_detail;
		payload.credit_term = formData.credit_term;
		payload.start_date = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : null;
		payload.contact_details_list = formData.contact_details_list;
		payload.head_quarters = formData.head_quarters;
		payload.business_office = formData.business_office;
		payload.invoice_address = formData.invoice_address;
		return payload;
	}
}
