import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInsuranceManagement } from "../interfaces/http/IInsuranceManagement";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IContactDetailsList } from "../interfaces/http/IPayerType";
import { IAddressV2 } from "../interfaces/http/IAddressV2";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class InsuranceManagementViewModel extends ConcurrencyRequestV2 {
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
	static mapFromHttpModel(httpData: IInsuranceManagement): InsuranceManagementViewModel {
		const viewData = new InsuranceManagementViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.company_id = httpData.company_id;
		viewData.tax_id = httpData.tax_id;
		viewData.company_name = httpData.company_name;
		viewData.company_name_local = httpData.company_name_local;
		viewData.payment_detail = httpData.payment_detail;
		viewData.credit_term = httpData.credit_term;
		viewData.start_date = httpData.start_date;
		viewData.contact_details_list = httpData.contact_details_list;
		viewData.head_quarters = httpData.head_quarters;
		viewData.business_office = httpData.business_office;
		viewData.invoice_address = httpData.invoice_address;
		return viewData;
	}
}
