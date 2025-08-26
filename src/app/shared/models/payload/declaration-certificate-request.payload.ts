import { DeclarationCertificateRequestFormModel } from "../forms/opd-certificate-and-form.form";

export class DeclarationCertificateRequestPayload {
  id: number | null;
	visit_uuid: string | null;
	surgery: number | null;
	procedure_option: number | null;
	diagnosis: number | null;
	immediate_pain_relief: number | null;
	intubation_ventilator: number | null;
	saline_blood: number | null;
	life_support: number | null;
	pierce_throat: number | null;
	dialysis: number | null;
	blood_pressure_heart_contraction_medication: number | null;
	age: number | null;
	has_identification_number: number | null;
	sign_name: number | null;
	surgery_details_local: string | null;
	procedure_details_local: string | null;
	diagnosis_details_local: string | null;
	other_intention_local: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	other_identification_number: string | null;
	other_identification_number_local: string | null;
	identification_card_number: string | null;
	identification_card_number_local: string | null;
	affiliation: string | null;
	affiliation_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number|null;

	static mapFromViewModel(formData: DeclarationCertificateRequestFormModel,languageData:{languageId:number}): DeclarationCertificateRequestPayload {
		let payload = new DeclarationCertificateRequestFormModel();
    payload.id = formData.id;
		payload.visit_uuid = formData.visit_uuid;
		payload.surgery = formData.surgery;
		payload.procedure_option = formData.procedure_option;
		payload.diagnosis = formData.diagnosis;
		payload.immediate_pain_relief = formData.immediate_pain_relief;
		payload.intubation_ventilator = formData.intubation_ventilator;
		payload.saline_blood = formData.saline_blood;
		payload.life_support = formData.life_support;
		payload.pierce_throat = formData.pierce_throat;
		payload.dialysis = formData.dialysis;
		payload.blood_pressure_heart_contraction_medication = formData.blood_pressure_heart_contraction_medication;
		payload.age = formData.age;
		payload.has_identification_number = formData.has_identification_number;
		payload.sign_name = formData.sign_name;
		payload.surgery_details_local = formData.surgery_details_local;
		payload.procedure_details_local = formData.procedure_details_local;
		payload.diagnosis_details_local = formData.diagnosis_details_local;
		payload.other_intention_local = formData.other_intention_local;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.other_identification_number = formData.other_identification_number;
		payload.other_identification_number_local = formData.other_identification_number_local;
		payload.identification_card_number = formData.identification_card_number;
		payload.identification_card_number_local = formData.identification_card_number_local;
		payload.affiliation = formData.affiliation;
		payload.affiliation_local = formData.affiliation_local;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
    payload.view_language=languageData?.languageId;
		return payload;
	}
}
