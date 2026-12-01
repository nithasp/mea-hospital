import { formatDate } from "@shared/functions/date.functions";
import { GovernmentManagementFormModel } from "../forms/government-management.form";
import { IContactDetailsList } from "../interfaces/http/IPayerType";

export class PayerGovernmentManagementInfoPayload {
	id?: number;
	is_active: number;
	government_id: string;
	tax_id: number;
	government_name: string;
	government_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: IContactDetailsList[];
	head_quarters: any;
	business_office: any;
	invoice_address: any;
  payer_type_link: string;
  
	static mapFromFormModel(formData: GovernmentManagementFormModel): PayerGovernmentManagementInfoPayload {
		const payload = new PayerGovernmentManagementInfoPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.government_id = formData.government_id;
		payload.tax_id = formData.tax_id;
		payload.government_name = formData.government_name;
		payload.government_name_local = formData.government_name_local;
		payload.payment_detail = formData.payment_detail;
		payload.credit_term = formData.credit_term;
		payload.start_date = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : "";
		payload.contact_details_list = formData.contact_details_list;
		payload.head_quarters = formData.head_quarters;
		payload.business_office = formData.business_office;
		payload.invoice_address = formData.invoice_address;
    payload.payer_type_link = formData.payer_type_link;
    
		return payload;
	}
}
