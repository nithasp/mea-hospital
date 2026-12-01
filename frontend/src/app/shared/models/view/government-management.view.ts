import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IGovernmentManagement } from "../interfaces/http/IGovernmentManagement";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IContactDetailsList } from "../interfaces/http/IPayerType";
import { IAddressV2 } from "../interfaces/http/IAddressV2";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
export class GovernmentManagementViewModel extends ConcurrencyRequestV2 {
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

	static mapFromHttpModel(httpData: IGovernmentManagement): GovernmentManagementViewModel {
		const viewData = new GovernmentManagementViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.goverment_id = httpData.goverment_id;
		viewData.tax_id = httpData.tax_id;
		viewData.goverment_name = httpData.goverment_name;
		viewData.goverment_name_local = httpData.goverment_name_local;
		viewData.payment_detail = httpData.payment_detail;
		viewData.credit_term = httpData.credit_term;
		viewData.start_date = httpData.start_date;
		viewData.contact_details_list = httpData.contact_details_list ?? {};
		viewData.head_quarters = httpData.head_quarters ?? {};
		viewData.business_office = httpData.business_office ?? {};
		viewData.invoice_address = httpData.invoice_address ?? {};
		viewData.payer_type_link = httpData.payer_type_link;

		return viewData;
	}
}
