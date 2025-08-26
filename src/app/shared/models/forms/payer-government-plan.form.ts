import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NUMBER_REGEXP } from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { PayerGovenmentPlanItemViewModel } from "../view/payer-govenment-mgmt-plan";

interface IPayerGovernmentPlanItemForm {
	company_id: FormControl<string | null> | string | null;
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	plan_code: FormControl<string | null> | string | null;
	plan_name: FormControl<string | null> | string | null;
	plan_name_local: FormControl<string | null> | string | null;
	information_id: FormControl<number | null> | number | null;
	payment_by: FormControl<number | null> | number | null;
	reimbursement_model: FormControl<number | null> | number | null;
	price_parameter: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
	is_expiry: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	discount_factor_type: FormControl<boolean | null> | boolean | null;
	income_type_details:
		| FormArray<FormGroup<PayerGovernmentPlanIncomeForm>>
		| PayerGovernmentPlanIncomeFormModel[]
		| null;
	nhso_code?: FormControl<string | null> | string | null;
	nhso_name?: FormControl<string | null> | string | null;
	inscl_code?: FormControl<string | null> | string | null;
	inscl_name?: FormControl<string | null> | string | null;
	company_name: FormControl<string | null> | string | null;
  account_code: FormControl<number | null> | number | null;
}

export class PayerGovernmentPlanItemForm implements IPayerGovernmentPlanItemForm {
	company_id = new FormControl<string | null>(null);
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	plan_code = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	plan_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	plan_name_local = new FormControl<string | null>(null);
	information_id = new FormControl<number | null>(null);
	payment_by = new FormControl<number | null>(null);
	reimbursement_model = new FormControl<number | null>(null);
	price_parameter = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
	is_expiry = new FormControl<string | null>("N");
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), {
		validators: [Validators.required],
		nonNullable: true
	});
	end_date = new FormControl<string | null>(null);
	discount_factor_type = new FormControl<boolean | null>(false);
	income_type_details = new FormArray<FormGroup<PayerGovernmentPlanIncomeForm>>([]);
	nhso_code = new FormControl<string | null>(null);
	nhso_name = new FormControl<string | null>(null);
	inscl_code = new FormControl<string | null>(null);
	inscl_name = new FormControl<string | null>(null);
	company_name = new FormControl<string | null>(null);
  account_code = new FormControl<number | null>(null);
}

export class PayerGovernmentPlanItemFormModel implements IPayerGovernmentPlanItemForm {
	id: number;
	is_active: number;
	company_id: string;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: number;
	reimbursement_model: number;
	price_parameter: number;
	note: string;
	is_expiry: string;
	start_date: string;
	end_date: string;
	discount_factor_type: boolean;
	income_type_details: IPayerGovernmentDiscountDetailForm[];
	nhso_code?: string;
	nhso_name?: string;
	inscl_code?: string;
	inscl_name?: string;
	information_id: number;
	company_name: string;
  account_code: number

	static mapFromViewModel(viewData: PayerGovenmentPlanItemViewModel): PayerGovernmentPlanItemFormModel {
		const formData = new PayerGovernmentPlanItemFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.plan_code = viewData.plan_code;
		formData.plan_name = viewData.plan_name;
		formData.plan_name_local = viewData.plan_name_local;
		formData.information_id = viewData.information_id;
		formData.payment_by = viewData.payment_by?.id;
		formData.reimbursement_model = viewData.reimbursement_model?.id;
		formData.price_parameter = viewData.price_parameter?.id;
		formData.note = viewData.note;
		formData.is_expiry = viewData.is_expiry;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.end_date = parseDate(viewData.end_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.discount_factor_type = viewData.discount_factor_type;
		formData.income_type_details =
			viewData?.income_type_details?.map(row => ({
				income_type_id: row.income_type_id.id,
				opd_discount: row.opd_discount,
				ipd_discount: row.ipd_discount
			})) ?? [];

		formData.nhso_code = viewData.nhso_code;
		formData.nhso_name = viewData.nhso_name;
		formData.inscl_code = viewData.inscl_code;
		formData.inscl_name = viewData.inscl_name;
		formData.company_name = viewData.company_name ?? "";
    formData.account_code = viewData.account_code?.id;

		return formData;
	}
}

export interface IPayerGovernmentDiscountDetailForm {
	income_type_id: number;
	opd_discount: number;
	ipd_discount: number;
}

interface IPayerGovernmentPlanIncomeForm {
	income_type_id: FormControl<number | null> | number | null;
	opd_discount: FormControl<number | null> | number | null;
	ipd_discount: FormControl<number | null> | number | null;
}

export class PayerGovernmentPlanIncomeForm implements IPayerGovernmentPlanIncomeForm {
	income_type_id = new FormControl<number | null>(null);
	opd_discount = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_REGEXP)]
	});
	ipd_discount = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_REGEXP)]
	});
}

export class PayerGovernmentPlanIncomeFormModel implements IPayerGovernmentPlanIncomeForm {
	income_type_id: number;
	opd_discount: number;
	ipd_discount: number;

	static mapFromViewModel(viewData: IPayerGovernmentDiscountDetailForm): PayerGovernmentPlanIncomeFormModel {
		const formData = new PayerGovernmentPlanIncomeFormModel();

		formData.income_type_id = viewData.income_type_id;
		formData.opd_discount = viewData.opd_discount;
		formData.ipd_discount = viewData.ipd_discount;

		return formData;
	}
}
