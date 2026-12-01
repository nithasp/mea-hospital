import { FormControl, FormGroup, Validators } from "@angular/forms";

import { PatientLoginViewModel } from "../view/patient-login.view";

interface IPatientLoginForm {
	patient_id: FormControl<number | null> | number | null;
	patient_dob: FormControl<string> | string | null;
}

export class PatientLoginForm implements IPatientLoginForm {
	patient_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});

	patient_dob = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class PatientLoginFormModel {
	patient_id: number | null;
	patient_dob: string | null;

	static mapFromViewModel(viewData: PatientLoginViewModel): PatientLoginFormModel {
		const formData = new PatientLoginFormModel();

		formData.patient_id = Number(viewData.patientId);
		formData.patient_dob = viewData.patientData.dateOfBirth;

		return formData;
	}
}
