import { ProstheticCertificatesRequestFormModel } from "../forms/opd-certificate-and-form.form";

export class ProstheticCertificatesRequestPayload {
  id: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	visit_uuid: string | null;
	visit_number: number | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	diagnosis_disease: string | null;
	diagnosis_disease_local: string | null;
	medication_required: number | null;
	blood_required: number | null;
	nutrition_required: number | null;
	oxygen_required: number | null;
	prosthetic_organ_required: number | null;
	lenses_required: number | null;
	other_required: number | null;
	other_details: string | null;
	other_details_local: string | null;
	lab_examination: number | null;
	xray_examination: number | null;
	service_area_a: string | null;
	service_area_b: string | null;
	service_area_c: string | null;
	service_area_d: string | null;
  service_area_alocal: string | null;
	service_area_blocal: string | null;
	service_area_clocal: string | null;
	service_area_dlocal: string | null;
	certificate_name: any;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number|null;

	static mapFromViewModel(formData: ProstheticCertificatesRequestFormModel,languageData:{languageId:number}): ProstheticCertificatesRequestPayload {
		let payload = new ProstheticCertificatesRequestPayload();
    payload.id = formData.id;
		payload.patient_id = formData.patient_id;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.visit_uuid = formData.visit_uuid;
		payload.visit_number = formData.visit_number;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.professional_number = formData.professional_number;
		payload.diagnosis_disease = formData.diagnosis_disease;
		payload.diagnosis_disease_local = formData.diagnosis_disease_local;
		payload.medication_required = formData.medication_required ? 1 : 0;
		payload.blood_required = formData.blood_required ? 1 : 0;
		payload.nutrition_required = formData.nutrition_required ? 1 : 0;
		payload.oxygen_required = formData.oxygen_required ? 1 : 0;
		payload.prosthetic_organ_required = formData.prosthetic_organ_required ? 1 : 0;
		payload.lenses_required = formData.lenses_required ? 1 : 0;
		payload.other_required = formData.other_required ? 1 : 0;
		payload.other_details = formData.other_details;
		payload.other_details_local = formData.other_details_local;
		payload.lab_examination = formData.lab_examination ? 1 : 0;
		payload.xray_examination = formData.xray_examination ? 1 : 0;
		payload.service_area_a = formData.service_area_a;
		payload.service_area_b = formData.service_area_b;
		payload.service_area_c = formData.service_area_c;
		payload.service_area_d = formData.service_area_d;
    payload.service_area_alocal = formData.service_area_alocal;
		payload.service_area_blocal = formData.service_area_blocal;
		payload.service_area_clocal = formData.service_area_clocal;
		payload.service_area_dlocal = formData.service_area_dlocal;
		payload.certificate_name = formData.certificate_name;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
    payload.view_language=languageData?.languageId;

    return payload;
		return payload;
	}
}
