import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IPayorBillingPatientFilter extends ICommonFiltersV2 {
	date_from?: string;
	date_to?: string;
	status?: string;
	is_payor?: number;
	plan_ids?: number[];
	hospital?: string[];
}

export interface IPayorInvoiceGeneratedFilter extends ICommonFiltersV2 {
	invoice_from?: string;
	invoice_to?: string;
	payor_plan_ids?: number[];
  patient_type?: string;
}
