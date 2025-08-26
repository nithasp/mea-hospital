import { IEnumV2 } from "../base/IEnumV2";
import { IOutstandingStatus } from "./IOpdBillingPayment";

export interface IOpdPrepareBill {
	patient_id: number;
	visit_id: number;
	station_uuid: string;
	prepare_bill: IPrepareBill[];
  outstanding_status: IOutstandingStatus
	patient_bill_data_list: IPatientBillData[];
  billing_initiated: number;
}

export interface IPatientBillData {
	excess: IPrepareBill;
	reimbursable: IPrepareBill;
}

export interface IPrepareBill {
	item_id: number;
	item_name: string;
	order_item_id: number;
	order_no: number;
	income_type_name_en: string;
	income_type_name_th: string;
	income_type_id: number;
	income_sequence: string;
	order_date_time: string;
	qty: number;
	price: number;
	cover_type: ICoverType[];
	total: number;
	discount: number;
	reimbursement_price: number;
	round: number;
	amount: number;
	plans: IPlan;
	billing_status: IEnumV2;
	order_item_status: string;
	item_type: string;
	station_name: string;
	order_by_name: string;
	bill_id: number;
	cancel_reason: string | null;
	medical_package: {
		id: number;
		package_name: string;
		package_name_th: string | null;
	} | null;
}

export interface ICoverType {
	cover_type_id: number;
	cover_type_name: string;
}

export interface IPlan {
	payment_by: string;
	plan_id: number | null;
	plan_name: string;
	plan_name_local: string | null;
	reimburse_model: string | null;
	plan_code: string;
}
