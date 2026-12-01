import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface ICorpManagementPayerPlan extends IConcurrencyRequestV2 {
	company_id: string;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: IEnumV2;
	reimbursement_model: IEnumV2;
	price_parameter: IEnumV2;
	note: string | null;
	is_expiry: string;
	start_date: string;
	end_date: string | null;
	discount_factor_type: boolean;
	income_type_details: any[];
	information: Information;
}

interface Information extends IConcurrencyRequestV2 {
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string | null;
	credit_term: string | null;
	start_date: string;
	contact_details_list: string | null;
	head_quarters: string | null;
	business_office: string | null;
	invoice_address: string | null;
	payer_type_link: string;
}
