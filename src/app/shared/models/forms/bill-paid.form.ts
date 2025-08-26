import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { BillPaidViewModel } from "../view/bill-paid.view";

interface IBillPaidForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	cash_payment: FormControl<number | null> | number | null;
  payment_details: FormArray<FormGroup<PaymentDetailsForm>> | PaymentDetailsFormModel[] | null;
  payment_notes: FormControl<string | null> | string | null;
}

export class BillPaidForm implements IBillPaidForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	cash_payment = new FormControl<number | null>(null);
  payment_details = new FormArray<FormGroup<PaymentDetailsForm>>([]);
  payment_notes = new FormControl<string | null>(null);
}

export class BillPaidFormModel {
	id: number;
	is_active: number;
	cash_payment: number;
  payment_notes: string;
  payment_details: PaymentDetailsFormModel[];

	static mapFromViewModel(viewData: BillPaidViewModel): BillPaidFormModel {
		const formData = new BillPaidFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}

interface IPaymentDetailsForm {
	payment_mode: FormControl<number | null> | number | null;
	bank_no: FormControl<number | null> | number | null;
	last_four_number: FormControl<number | null> | number | null;
	cheque_no: FormControl<number | null> | number | null;
  cheque_date: FormControl<string | null> | string | null;
	payment_received: FormControl<number | null> | number | null;
	machine_no: FormControl<string | null> | string | null;
	bank: FormControl<string | null> | string | null;
}



interface IPaymentDetailsForm {
	payment_mode: FormControl<number | null> | number | null;
	bank_no: FormControl<number | null> | number | null;
	last_four_number: FormControl<number | null> | number | null;
	cheque_no: FormControl<number | null> | number | null;
  cheque_date: FormControl<string | null> | string | null;
	payment_received: FormControl<number | null> | number | null;
	machine_no: FormControl<string | null> | string | null;
	bank: FormControl<string | null> | string | null;
  payment_mode_name: FormControl<string | null> | string | null;
}


export class PaymentDetailsForm implements IPaymentDetailsForm {
	payment_mode = new FormControl<number | null>(null);
	bank_no = new FormControl<number | null>(null);
	last_four_number = new FormControl<number | null>(null);
	cheque_no = new FormControl<number | null>(null);
  cheque_date = new FormControl<string | null>(null);
	payment_received = new FormControl<number | null>(null,[Validators.required]);
	machine_no = new FormControl<string | null>(null);
	bank = new FormControl<string | null>(null);
  payment_mode_name = new FormControl<string | null>(null);
}

export class PaymentDetailsFormModel {
	payment_mode: number;
  payment_mode_name: string;
	bank_no: number;
  last_four_number: number;
  cheque_no: number;
  cheque_date: string;
	payment_received: number;
	machine_no: string;
	bank: string;

	static mapFromViewModel(viewData: any): PaymentDetailsFormModel {
		const formData = new PaymentDetailsFormModel();

		formData.payment_mode = viewData.payment_mode
		formData.bank_no = viewData.bank_no
		formData.last_four_number = viewData.last_four_number
		formData.cheque_no = viewData.cheque_no
		formData.cheque_date = viewData.cheque_date
		formData.payment_received = viewData.payment_received
		formData.machine_no = viewData.machine_no
		formData.bank = viewData.bank

		return formData;
	}
}
