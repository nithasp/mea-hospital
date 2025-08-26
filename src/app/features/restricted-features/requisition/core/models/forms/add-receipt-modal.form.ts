import { FormControl, Validators } from "@angular/forms";

import { IRequisition } from "../../interfaces/http/IRequisition";

interface IAddReceiptModalForm {
	receipt_no: FormControl<string | null> | string | null;
	receipt_date: FormControl<string | Date | null> | string | Date | null;
	receipt_amount: FormControl<number | null> | number | null;
	doctor_fees: FormControl<number | null> | number | null;
	expense_account: FormControl<number | null> | number | null;
	dentistry_fee: FormControl<number | null> | number | null;
	dialysis_fee: FormControl<number | null> | number | null;
	count_dialysis: FormControl<number | null> | number | null;
}

export class AddReceiptModalForm implements IAddReceiptModalForm {
	receipt_no = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	receipt_date = new FormControl<string | Date | null>(null, {
		validators: [Validators.required]
	});
	receipt_amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	doctor_fees = new FormControl<number | null>(null);
	expense_account = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	dentistry_fee = new FormControl<number | null>(null);
	dialysis_fee = new FormControl<number | null>(null);
	count_dialysis = new FormControl<number | null>(null);
}

export class AddReceiptModalFormModel implements IAddReceiptModalForm {
	receipt_no: string;
	receipt_date: string | Date;
	receipt_amount: number;
	doctor_fees: number;
	expense_account: number;
	dentistry_fee: number;
	dialysis_fee: number;
	count_dialysis: number;
	static mapFromViewModel(viewData: IRequisition): AddReceiptModalFormModel {
		const formData = new AddReceiptModalFormModel();
		formData.receipt_no = viewData.receipt_no;
		formData.receipt_date = viewData.receipt_date;
		formData.receipt_amount = viewData.receipt_amount;
		formData.doctor_fees = viewData.doctor_fees;
		formData.expense_account = viewData.expense_account;
		formData.dentistry_fee = viewData.dentistry_fee;
		formData.dialysis_fee = viewData.dialysis_fee;
		formData.count_dialysis = viewData.count_dialysis;
		return formData;
	}
}
