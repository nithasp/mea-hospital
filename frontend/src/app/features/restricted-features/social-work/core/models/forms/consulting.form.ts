import { FormControl, Validators } from "@angular/forms";

import { SuggestionViewModel } from "../views/suggestion.view";

interface IConsultingForm {
	id: FormControl<number | null> | number | null; // suggestion_id
	patient_id: FormControl<number | null> | number | null; // hidden key เลขไอดีผู้ป่วย
	suggestion_date: FormControl<string> | string;
	suggestion_type: FormControl<number | null> | number | null; // 1 = ให้คำปรึกษาภายใน , 2 = ให้คำปรึกษาภายนอก
	amount: FormControl<number | null> | number | null;
	detail: FormControl<string | null> | string | null;
}

export class ConsultingForm implements IConsultingForm {
	id = new FormControl<number | null>(null, { nonNullable: true });
	patient_id = new FormControl<number | null>(null, { nonNullable: true });
	suggestion_date = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	suggestion_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	detail = new FormControl<string>("");
}

export class ConsultingFormModel implements IConsultingForm {
	id: number | null;
	patient_id: number;
	suggestion_date: string;
	suggestion_type: number;
  suggestion_type_name: string;
	amount: number;
	detail: string;

	static mapFromViewModel(viewData: SuggestionViewModel): ConsultingFormModel {
		const formData = new ConsultingFormModel();
		formData.id = viewData.id;
		// NOTE: update more
		formData.patient_id = viewData.id;
		formData.suggestion_date = viewData.suggestion_date;
		formData.suggestion_type = viewData.suggestion_type_id;
    formData.suggestion_type_name = viewData.suggestion_type_name;
		formData.amount = viewData.amount;
		formData.detail = viewData.detail;
		return formData;
	}
}
