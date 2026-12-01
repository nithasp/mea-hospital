import { formatDate } from "@shared/functions/date.functions";

import { IPayerCorpContactPerson, PayerCompanyContractMgtFormModel } from "../forms/payer-company-contract-mgmt.form";

export class PayerCompanyContractMgtItemPayload {
	id?: any;
	company_id: string;
	company_name: string;
	company_name_local: string;
	tax_id: number;
	payment_detail: string;
	credit_term: string;
	is_active: number;
	start_date: string | null;

	contact_details_list: IPayerCorpContactPerson[];
	head_quarters: any;
	business_office: any;
	invoice_address: any;
	static mapFromFormModel(formData: PayerCompanyContractMgtFormModel): PayerCompanyContractMgtItemPayload {
		const payload = new PayerCompanyContractMgtItemPayload();
		if (formData) {
			if (formData.id) payload.id = formData.id;
			payload.company_id = formData.company_id;
			payload.company_name = formData.company_name;
			payload.company_name_local = formData.company_name_local;
			payload.tax_id = formData.tax_id;
			payload.payment_detail = formData.payment_detail;
			payload.credit_term = formData.credit_term;
			payload.is_active = formData.is_active ? 1 : 0;
			payload.start_date = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : null;
			payload.contact_details_list = formData.contact_details_list;
			payload.head_quarters = formData.head_quarters;
			payload.business_office = formData.business_office;
			payload.invoice_address = formData.invoice_address;
		}

		return payload;
	}
}
