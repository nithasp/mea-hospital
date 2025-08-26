import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IProcurementPOList extends IConcurrencyRequestV2 {
	priority: string;
	purchase_order_no: string;
	purchase_order_type: string;
	purchase_request_no: Array<string>;
	vendor: string;
	purchase_order_date: string;
	expect_date: string;
	arrive_date: string;
	receive_no: string;
	receive_date: string;
	budget_type: string;
	payment_type: Array<string>;
	total_amount: string;
	po_status: string;
	po_note: string;
}
