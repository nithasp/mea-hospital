import { formatLocalDate } from "@shared/functions/date.functions";

import { AddReceiptModalFormModel } from "../forms/add-receipt-modal.form";

export class AddReceiptModalPayload {
	receipt_no: string;
	receipt_date: string | Date;
	receipt_amount: number;
	doctor_fees: number;
	expense_account: number;
	dentistry_fee: number;
	dialysis_fee: number;
	count_dialysis: number;

	static mapFromFormModel(formData: AddReceiptModalFormModel): AddReceiptModalPayload {
		const payload = new AddReceiptModalPayload();
		payload.receipt_no = formData.receipt_no;
		payload.receipt_date = formData.receipt_date ? formatLocalDate(formData.receipt_date as string) : "";
		payload.receipt_amount = formData.receipt_amount;
		payload.doctor_fees = formData.doctor_fees;
		payload.expense_account = formData.expense_account;
		payload.dentistry_fee = formData.dentistry_fee;
		payload.dialysis_fee = formData.dialysis_fee;
		payload.count_dialysis = formData.count_dialysis;
		return payload;
	}
}
