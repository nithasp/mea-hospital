import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import { IEnumData } from "./IEnumData";

export interface IPayorInvoiceBillingPayment {
	patient_bill_transaction: any;
	total_consolidated_bill: IOpdBillingPayment;
}

export interface IOpdBillingPayment {
	visit_id: number;
	bill_notes: string;
	bill_payment_id: number;
	total_amount: number;
	total_discount: number;
	total_round: number;
	total_billable_amount: number;
	total_billable_outstanding_amount: number | null;
	coverage_amount: number;
	deposit_amount: number;
	income_type_responses: IIncomeTypeResponse[];
	total_self_pay_non_reimbursable_amount: number;
	total_insurance_reimbursable: Array<ITotalInsuranceReimbursable>;
	total_insurance_self_pay_reimbursable: Array<ITotalInsuranceSelfPayReimbursable>;
	total_company_contract_reimbursable: Array<ITotalCompanyContractReimbursable>;
	total_government_reimbursable: Array<ITotalGovernmentReimbursable>;
	status: IEnumData;
	outstanding_status: IOutstandingStatus;
	bill_patient_pay_total: number;
	bill_patient_remaining_total: number;
	visit_summary_from_date: string;
	visit_summary_ref_number: string;
	visit_summary_to_date: string;
	total_visit_amount: number;
}
export interface IOutstandingStatus {
	bill_id: number;
	amount: number;
	date: string;
	reason: string;
	created_by: string;
	parent_visit_uuid: string;
	current_visit_uuid: string;
	current_visit_id: string;
	total_billable_amount: number;
	is_current_bill_outstanding: boolean;
	status: OutstandingStatusEnum;
}

export interface IIncomeTypeResponse {
	income_type_id: number;
	income_type_name: string;
	total_amount: number;
	discount: number;
	round: number;
	billable_amount: number;
	self_pay_non_reimbursable_amount: number;
	insurance_reimbursable: Array<IInsuranceReimbursable>;
	insurance_self_pay_reimbursable: Array<IInsuranceSelfPayReimbursable>;
	company_contract_reimbursable: Array<ICompanyContratReimbursable>;
	government_reimbursable: Array<IGovernmentReimbursable>;
	items: IItem[];
	deposit_amount: number;
}

export interface IInsuranceReimbursable {
	coverage_amount: number;
	insurance_plan_id: number;
	insurance_plan_name: string;
	reimbursable_amount: number;
	is_register_debtor: boolean;
}

export interface IInsuranceSelfPayReimbursable {
	coverage_amount: number;
	insurance_plan_id: number;
	insurance_plan_name: string;
	self_pay_reimbursable_amount: number;
}

export interface ICompanyContratReimbursable {
	company_contract_plan_id: number;
	company_contract_plan_name: string;
	reimbursable_amount: number;
	coverage_amount: number;
	is_register_debtor: boolean;
}

export interface IGovernmentReimbursable {
	government_plan_id: number;
	government_plan_name: string;
	reimbursable_amount: number;
	is_register_debtor: boolean;
	coverage_amount: number | null;
}

export interface IItem {
	item_id: number;
	item_name: string;
	qty: number;
	price: number;
	total: number;
	discount: number;
	round: number;
	billable_amount: number;
	self_pay: boolean;
	reimbursable_amount: number;
	order_item_status: string;
	billing_status: string;
}

export interface ITotalInsuranceReimbursable {
	insurance_plan_id: number;
	insurance_plan_name: string;
	reimbursable_amount: number;
	coverage_amount: number;
	is_register_debtor: boolean;
}

export interface ITotalInsuranceSelfPayReimbursable {
	insurance_plan_id: number;
	insurance_plan_name: string;
	self_pay_reimbursable_amount: number;
}

export interface ITotalCompanyContractReimbursable {
	company_contract_plan_id: number;
	company_contract_plan_name: string;
	is_register_debtor: boolean;
	reimbursable_amount: number;
}

export interface ITotalGovernmentReimbursable {
	government_plan_id: number;
	government_plan_name: string;
	is_register_debtor: boolean;
	reimbursable_amount: number;
	coverage_amount: number | null;
}
