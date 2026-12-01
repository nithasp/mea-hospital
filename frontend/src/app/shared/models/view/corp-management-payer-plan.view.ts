import { formatLocalDateTime } from "@shared/functions";
import { IConcurrencyRequestV2 } from "../interfaces/base/IConcurrencyV2";
import { ICorpManagementPayerPlan } from "../interfaces/http/ICorpManagementPayerPlan";
import { EnumV2ViewModel } from "./enum-v2.view";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class CorpManagementPayerPlanViewModel implements IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	reason?: string[] | undefined;
	status?: string | undefined;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string | undefined;
	updated_by?: string | undefined;
	updated_by_name?: string | undefined;
	deleted_at?: string | undefined;
	deleted_by?: string | undefined;
	deleted_by_name?: string | undefined;

	company_id: string;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: EnumV2ViewModel | null;
	reimbursement_model: EnumV2ViewModel | null;
	price_parameter: EnumV2ViewModel | null;
	note: string | null;
	is_expiry: string;
	start_date: string;
	end_date: string | null;
	discount_factor_type: boolean;
	income_type_details: any[];
	information: InformationViewModel | null;

	static mapFromHttpModel(httpData: ICorpManagementPayerPlan) {
		const viewData: CorpManagementPayerPlanViewModel = new CorpManagementPayerPlanViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.company_id = httpData.company_id;
		viewData.plan_code = httpData.plan_code;
		viewData.plan_name = httpData.plan_name;
		viewData.plan_name_local = httpData.plan_name_local;
		viewData.payment_by = httpData.payment_by ? EnumV2ViewModel.mapFromHttpModel(httpData.payment_by) : null;
		viewData.reimbursement_model = httpData.reimbursement_model
			? EnumV2ViewModel.mapFromHttpModel(httpData.reimbursement_model)
			: null;
		viewData.price_parameter = httpData.price_parameter
			? EnumV2ViewModel.mapFromHttpModel(httpData.price_parameter)
			: null;
		viewData.note = httpData.note;
		viewData.is_expiry = httpData.is_expiry;
		viewData.start_date = httpData.start_date;
		viewData.end_date = httpData.end_date;
		viewData.discount_factor_type = httpData.discount_factor_type;
		viewData.income_type_details = httpData.income_type_details;
		viewData.information = httpData.information ? InformationViewModel.mapFromHttpModel(httpData.information) : null;

		return viewData;
	}
}

export class InformationViewModel implements IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	reason?: string[] | undefined;
	status?: string | undefined;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string | undefined;
	updated_by?: string | undefined;
	updated_by_name?: string | undefined;
	deleted_at?: string | undefined;
	deleted_by?: string | undefined;
	deleted_by_name?: string | undefined;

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

	static mapFromHttpModel(httpData: ICorpManagementPayerPlan["information"]) {
		const viewData: InformationViewModel = new InformationViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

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
		viewData.payer_type_link = httpData.payer_type_link;

		return viewData;
	}
}
