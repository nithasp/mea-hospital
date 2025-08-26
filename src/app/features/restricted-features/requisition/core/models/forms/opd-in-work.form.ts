import { FormControl, Validators } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";

import { IRequisition } from "../../interfaces/http/IRequisition";

interface IOpdInWorkForm {
	id: FormControl<number | null> | number | null;
	doc_receive_date: FormControl<string | Date | null> | string | Date | null;
	admitted_date: FormControl<string | Date | null> | string | Date | null;
	cause_treatment: FormControl<number | null> | number | null;
	office_hours: FormControl<number | null> | number;
	hospital_id: FormControl<number | null> | number | null;
	hospital_type: FormControl<string | null> | string | null;
	amount_receipt: FormControl<number | null> | number | null;
	type_medical: FormControl<number | null> | number | null;
	accident_type: FormControl<number | null> | number | null;
	infringe: FormControl<number | null> | number | null;
	special_accident: FormControl<number | null> | number | null;
	sum_amount: FormControl<number | null> | number | null;
	doctor_fees: FormControl<number | null> | number | null;
	expense_account: FormControl<number | null> | number | null;
	sum_dialysis: FormControl<number | null> | number | null;
	count_dialysis: FormControl<number | null> | number | null;
	dentistry_amount: FormControl<number | null> | number | null;
}

export class OpdInWorkForm implements IOpdInWorkForm {
	id = new FormControl<number | null>(null);
	doc_receive_date = new FormControl<string | Date | null>(getCurrentDateTime(), {
		validators: [Validators.required]
	});
	admitted_date = new FormControl<string | Date | null>(null, {
		validators: [Validators.required]
	});
	cause_treatment = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	office_hours = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_type = new FormControl<string | null>(null);
	amount_receipt = new FormControl<number | null>(null);
	type_medical = new FormControl<number | null>(null);
	accident_type = new FormControl<number | null>(null);
	infringe = new FormControl<number | null>(null);
	special_accident = new FormControl<number | null>(null);
	sum_amount = new FormControl<number | null>(null);
	doctor_fees = new FormControl<number | null>(null);
	expense_account = new FormControl<number | null>(null);
	sum_dialysis = new FormControl<number | null>(null);
	count_dialysis = new FormControl<number | null>(null);
	dentistry_amount = new FormControl<number | null>(null);
}

export class OpdInWorkFormModel implements IOpdInWorkForm {
	id: number;
	doc_receive_date: string | Date;
	admitted_date: string | Date;
	cause_treatment: number;
	office_hours: number;
	hospital_id: number;
	hospital_type: string;
	amount_receipt: number;
	type_medical: number;
	accident_type: number;
	infringe: number;
	special_accident: number;
	sum_amount: number;
	doctor_fees: number;
	expense_account: number;
	sum_dialysis: number;
	count_dialysis: number;
	dentistry_amount: number;

	static mapFromViewModel(viewData: IRequisition): OpdInWorkFormModel {
		const formData = new OpdInWorkFormModel();
		formData.id = viewData.id;
		formData.doc_receive_date = viewData.doc_receive_date;
		formData.admitted_date = viewData.admitted_date;
		formData.cause_treatment = viewData.cause_treatment;
		formData.office_hours = viewData.office_hours;
		formData.hospital_id = viewData.hospital.id;
		formData.hospital_type = viewData.hospital.hospital_type.name;
		formData.amount_receipt = viewData.amount_receipt;
		formData.type_medical = viewData.type_medical;
		formData.accident_type = viewData.accident_type;
		formData.infringe = viewData.infringe;
		formData.special_accident = viewData.special_accident;
		formData.sum_amount = viewData.sum_amount;
		formData.doctor_fees = viewData.doctor_fees;
		formData.expense_account = viewData.expense_account;
		formData.sum_dialysis = viewData.sum_dialysist;
		formData.count_dialysis = viewData.count_dialysist;
		formData.dentistry_amount = viewData.dentistry_amount;

		return formData;
	}
}
