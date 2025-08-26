import { FormControl, Validators } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";

import { SocialWorkConsultingViewModel } from "../views/socialWorkConsulting.view";

interface ISocialWorkConsultingForm {
	amount: FormControl<number | null> | number | null;
	citizen_id: FormControl<string> | string;
	// created_date: string | Date; // TODO: date type
	created_date: FormControl<string | null> | string | null;
	created_name: FormControl<string> | string;
	detail: FormControl<string> | string;
	id: FormControl<number | null> | number | null;
	name: FormControl<string> | string;
	// suggestion_date: string | Date; // TODO: date type
	suggestion_date: FormControl<string | null> | string | null;
	suggestion_type_id: FormControl<number | null> | number | null;
	suggestion_type_name: FormControl<string> | string;
	// TODO: update text from get suggestion list
	forwarding_person: FormControl<number | null> | number | null;
	forwarding_person_text: FormControl<string> | string;
	patient_code: FormControl<string> | string;
	status: FormControl<number | null> | number | null;
}

export class SocialWorkConsultingForm implements ISocialWorkConsultingForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	citizen_id = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	// created_date: string | Date; // TODO: date type
	created_date = new FormControl<string | null>(getCurrentDateTime());
	created_name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	detail = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	// suggestion_date: string | Date; // TODO: date type
	suggestion_date = new FormControl<string | null>(getCurrentDateTime());
	suggestion_type_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	suggestion_type_name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	forwarding_person = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	forwarding_person_text = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	patient_code = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	status = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class SocialWorkConsultingFormModel implements ISocialWorkConsultingForm {
	id: number | null;
	amount: number | null;
	citizen_id: string;
	created_date: string | null; // TODO: date type
	created_name: string;
	detail: string;
	name: string;
	suggestion_date: string | null; // TODO: date type
	suggestion_type_id: number | null;
	suggestion_type_name: string;
	forwarding_person: number | null;
	forwarding_person_text: string;
	patient_code: string;
	status: number | null;

	static mapFromViewModel(viewData: SocialWorkConsultingViewModel): SocialWorkConsultingFormModel {
		const formData = new SocialWorkConsultingFormModel();
		formData.id = viewData.id;
		// NOTE: update more
		formData.amount = viewData.id;
		formData.citizen_id = viewData.detail;
		formData.created_date = viewData.created_date; // TODO: date type
		formData.created_name = viewData.created_name;
		formData.detail = viewData.detail;
		formData.name = viewData.name;
		formData.suggestion_date = viewData.suggestion_date; // TODO: date type
		formData.suggestion_type_id = viewData.suggestion_type_id;
		formData.suggestion_type_name = viewData.suggestion_type_name;
		formData.forwarding_person = viewData.forwarding_person;
		formData.forwarding_person_text = viewData.forwarding_person_text;
		formData.patient_code = viewData.patient_code;
		formData.status = viewData.status;

		return formData;
	}
}
