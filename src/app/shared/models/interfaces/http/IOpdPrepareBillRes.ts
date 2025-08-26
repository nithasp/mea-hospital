import { IEnumV2 } from "../base/IEnumV2";

export interface IOpdPrepareBillRes {
	bill_id: number;
	total_amount: number;
	discount_amount: number;
	round_off_amount: number;
	billable_amount: number;
	patient_id: number;
	visit_id: number;
	station_uuid: string;
	ref_number: number;
	status: IEnumV2;
	deposit_amount: number;
	balance_amount: number;
	bill_notes: string;
	cashier_name: string;
	payment_area: string;
	bill_items: any;
}
