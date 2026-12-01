import { MedicalRecordFormModel } from "../forms/medical-records.form";

export class PatientMedicalRecordPayload {
	idUlid: string;
	record_name: string;
	record_type: number;
	uploaded_by_name: string;
	uploaded_by_id: string;
	document_ids: Array<number>;
	note: string;
	addedFiles: Array<number>;
	uploaded_date_time: string;
	uploaded_date: string;
	uploaded_time: string;
	uploaded_by_organization_id: string;
  patient_name: string;
  patient_uuid: string;

	static mapFromFormModel(formData: MedicalRecordFormModel): PatientMedicalRecordPayload {
		const payload = new PatientMedicalRecordPayload();

		payload.record_name = formData.record_name;
		payload.record_type = formData.record_type;
		payload.uploaded_by_name = formData.uploaded_by_name;
		payload.uploaded_by_id = formData.uploaded_by_id;
    payload.document_ids = formData.addedFiles;
		payload.note = formData.note as string;
    payload.addedFiles = formData.addedFiles;
		payload.uploaded_date_time = formData.uploaded_date_time;
		payload.uploaded_date = formData.uploaded_date;
		payload.uploaded_time = formData.uploaded_time;
		payload.uploaded_by_organization_id = formData.uploaded_by_organization_id;
    payload.patient_name = formData.patient_name;
    payload.patient_uuid = formData.patient_uuid;

		return payload;
	}
}
