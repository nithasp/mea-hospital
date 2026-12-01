import { formatDate } from "@shared/functions/date.functions";

import {
	IPayerGovernmentDiscountDetailForm,
	PayerGovernmentPlanItemFormModel
} from "../forms/payer-government-plan.form";

export class PayerGovernmentPlanItemPayload {
	id: number;
	company_id: string;
	is_active: number;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: number;
	reimbursement_model: number;
	price_parameter: number;
	note: string;
	is_expiry: string;
	start_date: string | null;
	end_date: string | null;
	discount_factor_type: boolean;
	income_type_details: IPayerGovernmentDiscountDetailForm[];
	information_id: number;
	company_name: string;
  account_code: number;

	static mapFromFormModel(formData: PayerGovernmentPlanItemFormModel): PayerGovernmentPlanItemPayload {
		const payload = new PayerGovernmentPlanItemPayload();

		payload.id = formData.id;
		payload.company_id = formData.company_id;
		payload.is_active = Number(formData.is_active);
		payload.plan_code = formData.plan_code;
		payload.plan_name = formData.plan_name;
		payload.plan_name_local = formData.plan_name_local;
		payload.information_id = formData.information_id;
		payload.payment_by = formData.payment_by;
		payload.reimbursement_model = formData.reimbursement_model;
		payload.price_parameter = formData.price_parameter;
		payload.note = formData.note;
		payload.is_expiry = formData.is_expiry;
		payload.start_date = formData.start_date ? formatDate(formData.start_date, "DD-MM-YYYY") : null;
		payload.end_date =
			formData.end_date && payload.is_expiry === "Y" ? formatDate(formData.end_date, "DD-MM-YYYY") : null;
		payload.discount_factor_type = formData.discount_factor_type;
		payload.income_type_details = formData.income_type_details;
		payload.company_name = formData.company_name;
    payload.account_code = formData.account_code

		return payload;
	}
}
