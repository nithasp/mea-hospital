import { FormControl, Validators } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";

import { IRequisition } from "../../interfaces/http/IRequisition";

interface IOpdOutWorkForm {
	id: FormControl<number | null> | number | null;
	doc_receive_date: FormControl<string | Date | null> | string | Date | null;
	cause_treatment: FormControl<number | null> | number | null;
	receipt_no: FormControl<string | null> | string;
	admitted_date: FormControl<string | Date | null> | string | Date | null;
	receipt_date: FormControl<string | Date | null> | string | Date | null;
	service_time: FormControl<string | null> | string;
	hospital_id: FormControl<number | null> | number | null;
	hospital_type: FormControl<string | null> | string | null;
	back_payment: FormControl<boolean | null> | boolean | null;
	dentistry_amount: FormControl<number | null> | number | null;
	withdrawn_funds: FormControl<number | null> | number | null;
	balance_amount: FormControl<number | null> | number | null;
	receipt_amount: FormControl<number | null> | number | null;
	available_funds: FormControl<number | null> | number | null;
}

export class OpdOutWorkForm implements IOpdOutWorkForm {
	id = new FormControl<number | null>(null);
	doc_receive_date = new FormControl<string | Date | null>(getCurrentDateTime(), {
		validators: [Validators.required]
	});
	cause_treatment = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	receipt_no = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	admitted_date = new FormControl<string | Date | null>(null, {
		validators: [Validators.required]
	});
	receipt_date = new FormControl<string | Date | null>(null, {
		validators: [Validators.required]
	});
	service_time = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_type = new FormControl<string | null>(null);
	back_payment = new FormControl<boolean | null>(null);
	dentistry_amount = new FormControl<number | null>(null);
	withdrawn_funds = new FormControl<number | null>(null);
	balance_amount = new FormControl<number | null>(null);
	receipt_amount = new FormControl<number | null>(null);
	available_funds = new FormControl<number | null>(null);
}

export class OpdOutWorkFormModel implements IOpdOutWorkForm {
	id: number;
	doc_receive_date: string | Date;
	cause_treatment: number;
	receipt_no: string;
	admitted_date: string | Date;
	receipt_date: string | Date;
	service_time: string;
	hospital_id: number;
	hospital_type: string;
	back_payment: boolean;
	dentistry_amount: number | null;
	withdrawn_funds: number;
	balance_amount: number;
	receipt_amount: number | null;
	available_funds: number | null;

	static mapFromViewModel(viewData: IRequisition): OpdOutWorkFormModel {
		const formData = new OpdOutWorkFormModel();
		formData.id = viewData.id;
		formData.doc_receive_date = viewData.doc_receive_date;
		formData.cause_treatment = viewData.cause_treatment;
		formData.receipt_no = viewData.receipt_no;
		formData.admitted_date = viewData.admitted_date;
		formData.receipt_date = viewData.receipt_date;
		formData.service_time = viewData.service_time;
		formData.hospital_id = viewData.hospital.id;
		formData.hospital_type = viewData.hospital.hospital_type.name;
		formData.back_payment = viewData.back_payment;
		formData.dentistry_amount = viewData.dentistry_amount === 0 ? null : viewData.dentistry_amount;
		formData.withdrawn_funds = viewData.withdrawn_funds;
		formData.balance_amount = viewData.balance_amount;
		formData.receipt_amount = viewData.receipt_amount === 0 ? null : viewData.receipt_amount;
		formData.available_funds = viewData.available_funds === 0 ? null : viewData.available_funds;

		return formData;
	}
}
