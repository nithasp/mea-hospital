import { formatLocalDateTime } from "@shared/functions";
import { IBillingDataTransactionHistory } from "../interfaces/http/IBillingDataTransactionHistory";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";

export interface IBillingDataTransactionHistoryViewModel {
	billTransactionId: number;
	billId: number;
	transactionDate: string;
	cashierName: string | null;
	paymentArea: string | null;
	referenceNo: string[];
	status: string;
	visitId: number;
	visitUlid: string;
	transactionType: string[];
	reconcileReason: {
		reconcileBy: string;
		reconcileDate: string;
		reconcileReason: string;
	} | null;
	outstandingStatus: string | null;
}

export class BillingDataTransactionHistoryViewModel implements IBillingDataTransactionHistoryViewModel {
	billTransactionId: number;
	billId: number;
	transactionDate: string;
	cashierName: string | null;
	paymentArea: string | null;
	referenceNo: string[];
	status: string;
	visitId: number;
	visitUlid: string;
	transactionType: string[];
	reconcileReason: { reconcileBy: string; reconcileDate: string; reconcileReason: string } | null;
	outstandingStatus: OutstandingStatusEnum | null;

	static mapFromHttpModel(httpData: IBillingDataTransactionHistory): IBillingDataTransactionHistoryViewModel {
		const viewData: IBillingDataTransactionHistoryViewModel = new BillingDataTransactionHistoryViewModel();
		const transactions = httpData.transactions ?? [];
		// viewData.billTransactionId = httpData.bill_transaction_id;
		viewData.billId = httpData.bill_id;
		viewData.transactionDate = formatLocalDateTime(transactions.at(0)?.transaction_date!, "DD-MM-YYYY HH:mm");
		viewData.cashierName = transactions.at(0)?.cashier_name ?? null;
		viewData.paymentArea = transactions.at(0)?.payment_area ?? null;
		viewData.referenceNo = [...transactions.map(element => element.reference_no!)];
		viewData.status = httpData.status;
		viewData.visitId = transactions.at(0)?.visit_id!;
		viewData.visitUlid = httpData.visit_id_ulid;
		viewData.transactionType = [...transactions.map(element => element.transaction_type!)];
		viewData.reconcileReason = transactions.at(0)?.reconcile_reason
			? {
					reconcileBy: transactions.at(0)?.reconcile_reason?.reconcile_by!,
					reconcileDate: transactions.at(0)?.reconcile_reason?.reconcile_date!,
					reconcileReason: transactions.at(0)?.reconcile_reason?.reconcile_reason!
			  }
			: null;
		viewData.outstandingStatus = transactions.at(0)?.outstanding_status!;

		return viewData;
	}
}
