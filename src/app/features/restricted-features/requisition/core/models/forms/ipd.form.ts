import { FormControl, Validators } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";

import { IRequisition } from "../../interfaces/http/IRequisition";

interface IIpdForm {
	id: FormControl<number | null> | number | null;
	doc_receive_date: FormControl<string | Date | null> | string | Date | null;
	admitted_date: FormControl<string | Date | null> | string | Date | null;
	discharged_date: FormControl<string | Date | null> | string | Date | null;
	cause_treatment: FormControl<number | null> | number | null;
	receipt_no: FormControl<string | null> | string;
	receipt_date: FormControl<string | Date | null> | string | Date | null;
	office_hours: FormControl<number | null> | number;
	hospital_id: FormControl<number | null> | number | null;
	hospital_name: FormControl<string | null> | string | null;
	hospital_type: FormControl<string | null> | string | null;
	hospital_type_id: FormControl<number | null> | number | null;
	hospital_type_name: FormControl<string | null> | string | null;
	type_medical: FormControl<number | null> | number | null;
	accident_type: FormControl<number | null> | number | null;
	infringe: FormControl<number | null> | number | null;
	special_accident: FormControl<number | null> | number | null;
	special_accident_boolean: FormControl<boolean | null> | boolean | null;
	expense_fees: FormControl<number | null> | number | null;
	sleeping_count: FormControl<number | null> | number | null;
	doctor_fees: FormControl<number | null> | number | null;
	expense_icu_fees: FormControl<number | null> | number | null;
	sleeping_icu_count: FormControl<number | null> | number | null;
	service_fees: FormControl<number | null> | number | null;
	sum_amount: FormControl<number | null> | number | null;
	expense_account: FormControl<number | null> | number | null;
	instalment: FormControl<boolean | null> | boolean | null;
}

export class IpdForm implements IIpdForm {
	id = new FormControl<number | null>(null);
	doc_receive_date = new FormControl<string | Date | null>(getCurrentDateTime(), {
		validators: [Validators.required]
	});
	admitted_date = new FormControl<string | Date | null>(null);
	discharged_date = new FormControl<string | Date | null>(null);
	cause_treatment = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	receipt_no = new FormControl<string | null>(null);
	receipt_date = new FormControl<string | Date | null>(null);
	office_hours = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_name = new FormControl<string | null>(null);
	hospital_type = new FormControl<string | null>(null);
	hospital_type_id = new FormControl<number | null>(null);
	hospital_type_name = new FormControl<string | null>(null);
	type_medical = new FormControl<number | null>(null);
	accident_type = new FormControl<number | null>(null);
	infringe = new FormControl<number | null>(null);
	special_accident = new FormControl<number | null>(null);
	special_accident_boolean = new FormControl<boolean | null>(null);

	expense_fees = new FormControl<number | null>(null);
	sleeping_count = new FormControl<number | null>(null);
	doctor_fees = new FormControl<number | null>(null);
	expense_icu_fees = new FormControl<number | null>(null);
	sleeping_icu_count = new FormControl<number | null>(null);
	service_fees = new FormControl<number | null>(null);
	sum_amount = new FormControl<number | null>(null);
	expense_account = new FormControl<number | null>(null);
	instalment = new FormControl<boolean | null>(null);
}

export class ipdFormModel implements IIpdForm {
	id: number;
	doc_receive_date: string | Date;
	admitted_date: string | Date;
	discharged_date: string | Date;
	cause_treatment: number;
	receipt_no: string;
	receipt_date: string | Date;
	office_hours: number;
	hospital_id: number;
	hospital_name: string;
	hospital_type: string;
	hospital_type_id: number;
	hospital_type_name: string;
	type_medical: number;
	accident_type: number;
	infringe: number;
	special_accident: number;
	special_accident_boolean: boolean | null;
	expense_fees: number | null;
	sleeping_count: number | null;
	doctor_fees: number | null;
	expense_icu_fees: number | null;
	sleeping_icu_count: number | null;
	service_fees: number | null;
	sum_amount: number | null;
	expense_account: number | null;
	instalment: boolean;
	static mapFromViewModel(viewData: IRequisition): ipdFormModel {
		const formData = new ipdFormModel();
		formData.id = viewData.id;
		formData.doc_receive_date = viewData.doc_receive_date;
		formData.admitted_date = viewData.admitted_date;
		formData.discharged_date = viewData.admitted_date;
		formData.cause_treatment = viewData.cause_treatment;
		formData.receipt_no = viewData.receipt_no;
		formData.receipt_date = viewData.receipt_date;
		formData.office_hours = viewData.office_hours;
		if (viewData.hospital) {
			formData.hospital_id = viewData.hospital.id;
			formData.hospital_name = viewData.hospital.name;
			formData.hospital_type_id = viewData.hospital.hospital_type.id;
			formData.hospital_type_name = viewData.hospital.hospital_type.name;
		}
		formData.type_medical = viewData.type_medical;
		formData.accident_type = viewData.accident_type;
		formData.infringe = viewData.infringe;
		formData.special_accident = viewData.special_accident;
		formData.special_accident_boolean =
			viewData.special_accident === 1 ? false : viewData.special_accident === 2 ? true : null;
		formData.expense_fees = viewData.expense_fees === 0 ? null : viewData.expense_fees;
		formData.sleeping_count = viewData.sleeping_count === 0 ? null : viewData.sleeping_count;
		formData.doctor_fees = viewData.doctor_fees === 0 ? null : viewData.doctor_fees;
		formData.expense_icu_fees = viewData.expense_icu_fees === 0 ? null : viewData.expense_icu_fees;
		formData.sleeping_icu_count = viewData.sleeping_icu_count === 0 ? null : viewData.sleeping_icu_count;
		formData.service_fees = viewData.service_fees === 0 ? null : viewData.service_fees;
		formData.sum_amount = viewData.sum_amount === 0 ? null : viewData.sum_amount;
		formData.expense_account = viewData.expense_account === 0 ? null : viewData.expense_account;
		formData.instalment = viewData.instalment;

		return formData;
	}
}
