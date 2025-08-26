import { FormControl, Validators } from "@angular/forms";

import { PatientViewModel } from "../views/patient.view";

interface IPatientForm {
	address: FormControl<string | null> | string;
	age: FormControl<string | null> | string;
	citizen_id: FormControl<string | null> | string;
	mobile: FormControl<string | null> | string;
	name: FormControl<string | null> | string;
	id: FormControl<number | null> | number;
	code: FormControl<string | null> | string;
	position: FormControl<string | null> | string;
	sex: FormControl<string | null> | string;
	working_status: FormControl<string | null> | string;

	passport_number: FormControl<string | null> | string;
	division: FormControl<string | null> | string;
	division_id: FormControl<string | null> | string;
	relationships_text: FormControl<string | null> | string;
}

export class PatientForm implements IPatientForm {
	address = new FormControl<string>("");
	age = new FormControl<string>("");
	citizen_id = new FormControl<string>("", {
		validators: [
			Validators.minLength(13),
			Validators.maxLength(17)
			// Validators.pattern("[1-8]-[0-9]{4}-[0-9]{5}-[0-9]{2}-[0-9]") // NOTE: add this Validators.pattern when onblur
		],
		nonNullable: true
	});
	mobile = new FormControl<string>("");
	name = new FormControl<string>("", {
		validators: [Validators.required]
	});
	id = new FormControl<number>(0);
	code = new FormControl<string>("");
	position = new FormControl<string>("");
	sex = new FormControl<string | null>(null);
	working_status = new FormControl<string>("");

	passport_number = new FormControl<string>("");
	division = new FormControl<string | null>(null);
	division_id = new FormControl<string | null>(null);
	relationships_text = new FormControl<string | null>(null);
}

export class PatientFormModel implements IPatientForm {
	code: string;
	address: string;
	age: string;
	citizen_id: string;
	mobile: string;
	name: string;
	id: number;
	position: string;
	sex: string;
	working_status: string;

	passport_number: string;
	division: string;
	division_id: string;
	relationships_text: string;

	static mapFromViewModel(viewData: PatientViewModel): PatientFormModel {
		const formData = new PatientFormModel();
		formData.address = viewData.address;
		formData.age = viewData.age;
		formData.citizen_id = viewData.citizen_id;
		formData.mobile = viewData.mobile;
		formData.name = viewData.name;
		formData.id = viewData.id;
		formData.code = viewData.code;
		formData.position = viewData.position;
		formData.sex = viewData.sex;
		formData.working_status = viewData.working_status;

		formData.passport_number = viewData.passport_number;
		formData.division = viewData.division;
		formData.division_id = viewData.division_id;
		formData.relationships_text = viewData.relationships_text;

		return formData;
	}
}
