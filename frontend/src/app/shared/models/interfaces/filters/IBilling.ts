import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IBillingPatientFilter extends ICommonFiltersV2 {
  department?: string;
  station?: string;
  billing_code?: string;
  payer_type?: number;
  plan_name?: string;
  date_from?: string;
  date_to?: string;
  status?: string;
}