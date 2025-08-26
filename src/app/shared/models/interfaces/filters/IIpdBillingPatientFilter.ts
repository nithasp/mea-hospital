import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IIpdBillingPatientFilter extends ICommonFiltersV2 {
	department_uuid?: string;
	station_uuid?: string;
	ward_id?: number;
	room_id?: number;
	bed_id?: number;
	payer_type_id?: number;
	doctor_uuid?: string;
	billing_code?: string;
	plan_name?: string;
	date_from?: string;
	date_to?: string;
	status?: string;
  discharge_date_from?: string;
  discharge_date_to?: string;
}
