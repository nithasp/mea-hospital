

export class MEACertificatePayload {
	certificate_name: number;
    patient_id: number;
    visit_number: string;
    date_of_writing: string;
    doctor_name: string;
    doctor_name_local: string;
    professional_number: string;
    visit_date: string;
    diagnosis_disease: string;
    diagnosis_disease_local: string;
    surgery_details_local: string;
    surgery_details: string;
    examination_service: number;
    examination_service_date: string;
    admitted: number;
    admitted_days: number;
    admitted_from: string;
    admitted_to: string;
    break_details: number;
    break_days: number;
    break_from: string;
    break_to: string;
    other: number;
    other_details: string;
    other_details_local: string;

	static mapFromFormModel(formData: any): MEACertificatePayload {

		const payload = new MEACertificatePayload();
		return payload;
	}
}
