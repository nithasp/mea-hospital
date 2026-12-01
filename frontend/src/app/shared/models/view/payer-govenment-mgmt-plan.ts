import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPayerGovenmentPlan, IPayerGovenmentPlanDiscountDetail } from "../interfaces/http/IPayerGovenmentPlan";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class PayerGovenmentPlanItemViewModel extends ConcurrencyRequestV2 {
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: IEnumData;
	reimbursement_model: IEnumData;
	price_parameter: IEnumData;
	note: string;
	is_expiry: string;
	start_date: string;
	end_date: string;
	discount_factor_type: boolean;
	income_type_details: IPayerGovenmentPlanDiscountDetail[];
	nhso_code?: string;
	nhso_name?: string;
	inscl_code?: string;
	inscl_name?: string;
	information_id: number;
	company_name: string;
  goverment_id: string;
  payer_type_link: string;
  account_code: IEnumData;

	static mapFromHttpModel(httpData: IPayerGovenmentPlan): PayerGovenmentPlanItemViewModel {
		let viewData = new PayerGovenmentPlanItemViewModel();

		viewData.id = httpData.id;
		viewData.goverment_id = httpData.goverment_id;
		viewData.is_active = httpData.is_active;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.plan_code = httpData.plan_code;
		viewData.plan_name = httpData.plan_name;
		viewData.plan_name_local = httpData.plan_name_local;
		viewData.information_id = httpData.information_id;
		viewData.payment_by = httpData.payment_by;
		viewData.reimbursement_model = httpData.reimbursement_model;
		viewData.price_parameter = httpData.price_parameter;
		viewData.note = httpData.note;
		viewData.is_expiry = httpData.is_expiry;
		viewData.start_date = httpData.start_date;
		viewData.end_date = httpData.end_date;
		viewData.discount_factor_type = httpData.discount_factor_type;
		viewData.income_type_details = httpData.income_type_details;
		viewData.nhso_code = httpData?.nhso_code;
		viewData.nhso_name = httpData?.nhso_name;
		viewData.inscl_code = httpData?.inscl_code;
		viewData.inscl_name = httpData?.inscl_name;
		viewData.company_name = httpData.information?.company_name;
		viewData.payer_type_link = httpData.information?.payer_type_link;
    viewData.account_code = httpData.account_code
		return viewData;
	}
}
