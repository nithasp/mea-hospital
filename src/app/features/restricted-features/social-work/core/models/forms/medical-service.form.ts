import { FormControl, Validators } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { IMedicalServiceSave } from "../../interfaces/http/IMedicalServiceSave";

interface IMedicalServiceForm {
	dateRange: FormControl<IDateRange | null> | IDateRange | null;
	total_date: FormControl<number | null> | number | null;
	hospital_id: FormControl<number | null> | number | null;
	amount: FormControl<number | null> | number | null;
	future_amount: FormControl<number | null> | number | null;
	detail: FormControl<string | null> | string | null;
}

export class MedicalServiceForm implements IMedicalServiceForm {
	dateRange = new FormControl<IDateRange | null>(null, {
		validators: [Validators.required]
	});
	total_date = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	future_amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	detail = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class MedicalServiceFormModel implements IMedicalServiceForm {
	dateRange: IDateRange;
	admitted_date: string;
	discharged_date: string;
	total_date: number;
	hospital_id: number;
	amount: number;
	future_amount: number;
	detail: string;

	static mapFromViewModel(viewData: IMedicalServiceSave): MedicalServiceFormModel {
		const formData = new MedicalServiceFormModel();
		formData.dateRange = viewData.dateRange;
		formData.admitted_date = viewData.admitted_date;
		formData.discharged_date = viewData.discharged_date;
		formData.total_date = viewData.total_date;
		formData.hospital_id = viewData.hospital_id;
		formData.amount = viewData.amount;
		formData.future_amount = viewData.future_amount;
		formData.detail = viewData.detail;

		return formData;
	}
}
