import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IAddressV2 } from "./IAddressV2";
import { IBusinessOffice, IContactDetailsList, IHeadQuarters, IInvoiceAddress } from "./IPayerType";

export interface IGovernmentManagement extends IConcurrencyRequestV2 {
	goverment_id: string;
	tax_id: number;
	goverment_name: string;
	goverment_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: IContactDetailsList[];
	head_quarters: IAddressV2;
	business_office: IAddressV2;
	invoice_address: IAddressV2;
  payer_type_link: string;
}
