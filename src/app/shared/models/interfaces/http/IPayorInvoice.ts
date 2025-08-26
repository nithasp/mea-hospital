import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IPayorInvoice extends IConcurrencyRequestV2 {
	invoice_date_time: string;
	invoice_number: string;
	patient_id: string;
	visit_id: string;
	patient_name: string;
	payor_type: string;
	payor_plan_id: number;
	payor_plan_name: string;
	bill_id: number;
	amount: string;
	cashier_uuid: string;
	cashier_name: string;
	patient_uuid: string;
	visit_uuid: string;
	admission_id: string;
	admission_ref: string;
	admission_no: number;
}
