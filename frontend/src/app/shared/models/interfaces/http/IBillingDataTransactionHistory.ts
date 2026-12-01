import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";

export interface IBillingDataTransactionHistory {
	bill_id: number;
	status: string;
  visit_id_ulid: string;
	transactions: Array<{
		bill_transaction_id: number;
		bill_id: number;
		transaction_date: string;
		cashier_name: string | null;
		payment_area: string | null;
		reference_no: string;
		status: string;
		visit_id: number;
		reconcile_reason: {
			reconcile_by: string;
			reconcile_date: string;
			reconcile_reason: string;
		} | null;
		transaction_type: string;
		outstanding_status: OutstandingStatusEnum | null;
	}>;
}
