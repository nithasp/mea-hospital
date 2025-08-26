import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IEnumData } from "./IEnumData";
import { IIncomeType } from "./IIncomeType";

export interface IPayerGovenmentPlanDiscountDetail {
	income_type_id: IIncomeType;
	opd_discount: number;
	ipd_discount: number;
}

export interface IPayerGovenmentPlan extends IConcurrencyRequestV2 {
  goverment_id: string;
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
	information: IInformation;
  account_code: IEnumData
}
export interface IInformation {
	id: number;
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	is_active: boolean;
	start_date: string;
  payer_type_link: string;
}
