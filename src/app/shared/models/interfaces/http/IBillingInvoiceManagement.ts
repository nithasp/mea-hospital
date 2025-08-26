import { IJavaVisit } from "./IJavaVisit";

export interface IBillingInvoiceManagement {
	id: number;
	invoice_number: string;
	invoice_date: string;
	patient_id: string;
	company_id: CompanyId;
	plan_id: PlanId;
	invoice_amount: number;
	visit_ulid: IJavaVisit;
	invoice_status: string;
	created_by: string | null;
	updated_by: string | null;
	created_by_name: string | null;
	updated_by_name: string | null;
  payment_by: string | null;
  receipt_date: string | null;
  bad_dept_reason: string | null;
  vn_an: string | null;
}

export interface CompanyId {
	id: number;
	company_id: string;
	tax_id: number;
	company_name: string | null;
	company_name_local: string | null;
	payment_detail: string;
	credit_term: string | null;
	is_active: number;
	start_date: string;
	type: string;
	goverment_id: number | null;
	goverment_name: string | null;
	goverment_name_local: string | null;
	payer_type_link: string | null;
}

export interface PlanId {
	plan_id: number;
	plan_name: string;
	plan_name_local: string | null;
	reimburse_model: string;
	plan_code: string;
	payment_by: string;
}
