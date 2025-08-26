import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IAddressV2 } from "./IAddressV2";
import { IContactDetailsList } from "./IPayerType";

export interface IInsuranceManagement extends IConcurrencyRequestV2 {
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: IContactDetailsList[];
	head_quarters: IAddressV2;
	business_office: IAddressV2;
	invoice_address: IAddressV2;
}
