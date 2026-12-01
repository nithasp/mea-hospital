export class BillingInvoiceManagementConfirmPaymentPayload {
	note: string;
	payment_by: number;
	receipt_status: number;

	constructor(note: string, paymentBy: number, receiptStatus: number) {
		this.note = note;
		this.payment_by = paymentBy;
		this.receipt_status = receiptStatus;
	}
}
