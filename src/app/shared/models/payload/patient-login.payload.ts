import { PatientLoginFormModel } from "../forms/patient-login.form";

export class PatientLoginPayload {
	patientId: number | null;
	password: string | null;

	static mapFromFormModel(formData: PatientLoginFormModel): PatientLoginPayload {
		const payload = new PatientLoginPayload();

		payload.patientId = formData.patient_id;
		payload.password = formData.patient_dob;

		return payload;
	}
}
