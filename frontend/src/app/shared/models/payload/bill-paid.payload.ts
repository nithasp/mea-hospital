import { BillPaidFormModel, PaymentDetailsFormModel } from "../forms/bill-paid.form";
import { BillingModeEnum } from "@shared/enums/billing-mode-enum";

export class BillPaidPayload {
	bill_id: number;
	is_active: number;
	total_paid_amount: number = 0;
	payment_notes: string;
	payment_details: PaymentDetailsPayload[];
	bill_notes: string | null;
  payment_area: string;

	static mapFromFormModel(
		formData: BillPaidFormModel,
		cashPaymentId: number,
    paymentArea: string,
		billNotes: string | null,
	): BillPaidPayload {
		const payload = new BillPaidPayload();

		if (formData.id) payload.bill_id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.payment_notes = formData.payment_notes;
		payload.payment_details = formData.payment_details.map(item => {
			const data = PaymentDetailsPayload.mapFromFormModel(item, formData.cash_payment);
			payload.total_paid_amount += data.paid_amount;
			return data;
		});

		if (formData.cash_payment) {
			payload.payment_details.push({ bill_payment_id: cashPaymentId, paid_amount: formData.cash_payment });
			payload.total_paid_amount += formData.cash_payment;
		}
		payload.bill_notes = billNotes;
    payload.payment_area = paymentArea;

		return payload;
	}
}

export class PaymentDetailsPayload {
	bill_payment_id: number;
	bank_no?: number;
	card_no?: number;
	bank_name?: string;
	machine_no?: string;
	paid_amount: number;
	cheque_date?: string;
	cheque_number?: number;

	static mapFromFormModel(formData: PaymentDetailsFormModel, cash: number) {
		const paymentPayload = new PaymentDetailsPayload();

		paymentPayload.bill_payment_id = formData.payment_mode;
		paymentPayload.paid_amount = formData.payment_received;
		paymentPayload.bank_name = formData.bank;

		if (formData.payment_mode_name === BillingModeEnum.BANK_TRANSFER) {
			paymentPayload.bank_no = formData.bank_no;
			paymentPayload.bank_name = formData.bank;
		}
		if (formData.payment_mode_name === BillingModeEnum.CHEQUE) {
			paymentPayload.cheque_date = formData.cheque_date;
			paymentPayload.cheque_number = formData.cheque_no;
		}

		if (formData.payment_mode_name === BillingModeEnum.DEBIT_CREDIT) {
			paymentPayload.card_no = formData.last_four_number;
			paymentPayload.machine_no = formData.machine_no;
		}
		return paymentPayload;
	}
}
