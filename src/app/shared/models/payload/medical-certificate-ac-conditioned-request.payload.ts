import moment from "moment";

import { MedicalCertificateAcConditionedRequestFormModel } from "../forms/opd-certificate-and-form.form";

export class MedicalCertificateAcConditionedRequestPayload {
	id: number | null;
	certificate_name: number | null;
	employee_id: number | null;
	visit_uuid: string | null;
	is_employee: number | null;
	is_contractor: number | null;
	affiliated_company: string | null;
	affiliated_company_local: string | null;
	visit_date: string | null;
	weight: number | null;
	height: number | null;
	bmi: number | null;
	blood_pressure_systolic1: number | null;
	blood_pressure_diastolic1: number | null;
	blood_pressure_systolic2: number | null;
	blood_pressure_diastolic2: number | null;
	heart_rate: number | null;
	respiratory_heart_condition: number | null;
	coronary_heart_disease: number | null;
	other_abnormalities: number | null;
	health_checkup: number | null;
	cbc: number | null;
	chest_xray: number | null;
	spironmetry: number | null;
	ekg: number | null;
	coronary_heart_disease_details: string | null;
	coronary_heart_disease_details_local: string | null;
	other_abnormalities_details: string | null;
	other_abnormalities_details_local: string | null;
	health_checkup_details: string | null;
	health_checkup_details_local: string | null;
	cbc_details: string | null;
	cbc_details_local: string | null;
	chest_xray_details: string | null;
	chest_xray_details_local: string | null;
	spironmetry_details: string | null;
	spironmetry_details_local: string | null;
	ekg_details: string | null;
	ekg_details_local: string | null;
	other_note: string | null;
	other_note_local: string | null;
	risk_factor_air_condition: number | null;
	risk_factor_poor_ventilation: number | null;
	prohibit_poor_ventilation: number | null;
	risk_factor_poor_ventilation_details: number | null;
	risk_factor_poor_ventilation_details_local: number | null;
	prohibit_poor_ventilation_details: number | null;
	prohibit_poor_ventilation_details_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	patient_uuid: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	asthma_epilepsy_other_heart_disease_history: number | null;
	asthma_epilepsy_other_heart_disease_history_details: string | null;
	asthma_epilepsy_other_heart_disease_history_details_local: string | null;
	no_asthma_epilepsy_heart_disease_history: number | null;
	no_asthma_epilepsy_heart_disease_history_details: string | null;
	no_asthma_epilepsy_heart_disease_history_details_local: string | null;
	view_language: number | null;
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		formData: MedicalCertificateAcConditionedRequestFormModel,
		languageData: any
	): MedicalCertificateAcConditionedRequestPayload {
		let payload = new MedicalCertificateAcConditionedRequestFormModel();
		payload.id = formData.id;
		payload.employee_id = formData.employee_id;
		payload.visit_uuid = formData.visit_uuid;
		payload.is_employee = formData.is_employee ? 1 : 0;
		payload.is_contractor = formData.is_contractor ? 1 : 0;
		payload.affiliated_company = formData.affiliated_company;
		payload.affiliated_company_local = formData.affiliated_company_local;
		payload.visit_date = moment(formData.visit_date).isValid()
			? moment(formData.visit_date).format("DD-MM-YYYY")
			: null;
		payload.weight = formData.weight;
		payload.height = formData.height;
		payload.bmi = formData.bmi;
		payload.blood_pressure_systolic1 = formData.blood_pressure_systolic1;
		payload.blood_pressure_diastolic1 = formData.blood_pressure_diastolic1;
		payload.blood_pressure_systolic2 = formData.blood_pressure_systolic2;
		payload.blood_pressure_diastolic2 = formData.blood_pressure_diastolic2;
		payload.heart_rate = formData.heart_rate;
		payload.respiratory_heart_condition = formData.respiratory_heart_condition ? 1 : 0;
		payload.other_abnormalities = formData.other_abnormalities ? 1 : 0;
		payload.health_checkup = formData.health_checkup ? 1 : 0;
		payload.cbc = formData.cbc ? 1 : 0;
		payload.chest_xray = formData.chest_xray ? 1 : 0;
		payload.spironmetry = formData.spironmetry ? 1 : 0;
		payload.ekg = formData.ekg ? 1 : 0;
		payload.coronary_heart_disease = formData.coronary_heart_disease ? 1 : 0;
		payload.coronary_heart_disease_details = formData.coronary_heart_disease_details;
		payload.coronary_heart_disease_details_local = formData.coronary_heart_disease_details_local;
		payload.other_abnormalities_details = formData.other_abnormalities_details;
		payload.other_abnormalities_details_local = formData.other_abnormalities_details_local;
		payload.health_checkup_details = formData.health_checkup_details;
		payload.health_checkup_details_local = formData.health_checkup_details_local;
		payload.cbc_details = formData.cbc_details;
		payload.cbc_details_local = formData.cbc_details_local;
		payload.chest_xray_details = formData.chest_xray_details;
		payload.chest_xray_details_local = formData.chest_xray_details_local;
		payload.spironmetry_details = formData.spironmetry_details;
		payload.spironmetry_details_local = formData.spironmetry_details_local;
		payload.ekg_details = formData.ekg_details;
		payload.ekg_details_local = formData.ekg_details_local;
		payload.other_note = formData.other_note;
		payload.other_note_local = formData.other_note_local;
		payload.risk_factor_air_condition = formData.risk_factor_air_condition ? 1 : 0;
		payload.risk_factor_poor_ventilation = formData.risk_factor_poor_ventilation ? 1 : 0;
		payload.prohibit_poor_ventilation = formData.prohibit_poor_ventilation ? 1 : 0;
		payload.risk_factor_poor_ventilation_details = formData.risk_factor_poor_ventilation_details;
		payload.risk_factor_poor_ventilation_details_local = formData.risk_factor_poor_ventilation_details_local;
		payload.prohibit_poor_ventilation_details = formData.prohibit_poor_ventilation_details;
		payload.prohibit_poor_ventilation_details_local = formData.prohibit_poor_ventilation_details_local;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.professional_number = formData.professional_number;
		payload.patient_uuid = formData.patient_uuid;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.asthma_epilepsy_other_heart_disease_history = formData.asthma_epilepsy_other_heart_disease_history ? 1 : 0;
		payload.asthma_epilepsy_other_heart_disease_history_details =
			formData.asthma_epilepsy_other_heart_disease_history_details;
		payload.asthma_epilepsy_other_heart_disease_history_details_local =
			formData.asthma_epilepsy_other_heart_disease_history_details_local;
		payload.no_asthma_epilepsy_heart_disease_history = formData.no_asthma_epilepsy_heart_disease_history ? 1 : 0;
		payload.no_asthma_epilepsy_heart_disease_history_details =
			formData.no_asthma_epilepsy_heart_disease_history_details;
		payload.no_asthma_epilepsy_heart_disease_history_details_local =
			formData.no_asthma_epilepsy_heart_disease_history_details_local;
		payload.view_language = languageData?.languageId;
		payload.certificate_name = formData.certificate_name;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
		return payload;
	}
}
