import { PhysicalTherapyCertificateFormModel } from "../forms/opd-certificate-and-form.form";
import { formatDate } from "@shared/functions/date.functions";

export class PhysicalTherapistPayload {
	id: number | null;
	visit_uuid: string | null;
	visit_number: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	license_number: string | null;
	date_from: string | null;
	date_to: string | null;
	medical_history_and_physical_examination: string | null;
	medical_history_and_physical_examination_local: string | null;
	physical_therapy_diagnosis: string | null;
	physical_therapy_diagnosis_local: string | null;
	physical_rehabilitation: string | null;
	physical_rehabilitation_local: string | null;
	certificate_name: any;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number|null;


	static mapFromFormModel(formData: PhysicalTherapyCertificateFormModel,languageData:{languageId:number}): PhysicalTherapistPayload {
		const payload = new PhysicalTherapistPayload();
		payload.id = formData.id;
		payload.visit_uuid = formData.visit_uuid;
		payload.visit_number = formData.visit_number;
		payload.patient_id = formData.patient_id;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.license_number = formData.license_number;
		payload.date_from = formData?.date_from ? formatDate(formData.date_from,'DD-MM-YYYY') : null;
		payload.date_to = formData?.date_to ? formatDate(formData.date_to,'DD-MM-YYYY') : null;
		payload.medical_history_and_physical_examination = formData.medical_history_and_physical_examination;
		payload.medical_history_and_physical_examination_local = formData.medical_history_and_physical_examination_local;
		payload.physical_therapy_diagnosis = formData.physical_therapy_diagnosis;
		payload.physical_therapy_diagnosis_local = formData.physical_therapy_diagnosis_local;
		payload.physical_rehabilitation = formData.physical_rehabilitation;
		payload.physical_rehabilitation_local = formData.physical_rehabilitation_local;
		payload.certificate_name = formData.certificate_name;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
    payload.view_language = languageData?.languageId;
    return payload;
	}
}
