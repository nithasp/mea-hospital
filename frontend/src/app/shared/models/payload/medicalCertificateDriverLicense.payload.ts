import moment from "moment";

import { formatLocalDateTime } from "@shared/functions";

import { MedicalCertificateDriverLicenseFormModel } from "../forms/opd-certificate-and-form.form";

export class MedicalCertificateDriverLicensePayload {
	id: number | null;
	certificate_name: number | null;
	other_history_hospital: number | null;
	other_history_hospital_details: string | null;
	visit_uuid: string | null;
	book_number: string | null;
	number: string | null;
	patient_uuid: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	identification_card_number: string | null;
	patient_address: string | null;
	patient_address_local: string | null;
	chronic_disease: number | null;
	chronic_disease_details: string | null;
	chronic_disease_details_local: string | null;
	accident_and_surgery: number | null;
	accident_and_surgery_details: string | null;
	accident_and_surgery_details_local: string | null;
	epilepsy: number | null;
	epilepsy_details: string | null;
	epilepsy_details_local: string | null;
	other_history: string | null;
	other_history_local: string | null;
	examination_location: string | null;
	examination_location_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	medical_practice_place: string | null;
	medical_practice_place_local: string | null;
	doctor_address: string | null;
	doctor_address_local: string | null;
	on_current_date: string | null;
	visit_date: string | null;
	weight: number | null;
	height: number | null;
	blood_pressure_systolic: number | null;
	blood_pressure_diastolic: number | null;
	heart_rate: number | null;
	general_physical_condition: number | null;
	general_physical_condition_details: string | null;
	general_physical_condition_details_local: string | null;
	other_disease: string | null;
	other_disease_local: string | null;
	doctor_summary: string | null;
	doctor_summary_local: string | null;
	view_language: number | null;
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		formData: MedicalCertificateDriverLicenseFormModel,
		languageData: any
	): MedicalCertificateDriverLicensePayload {
		let payload = new MedicalCertificateDriverLicensePayload();
		payload.id = formData.id;
		payload.certificate_name = formData.certificate_name;
		payload.other_history_hospital = formData.other_history_hospital;
		payload.other_history_hospital_details = formData.other_history_hospital_details;
		payload.visit_uuid = formData.visit_uuid;
		payload.book_number = formData.book_number;
		payload.number = formData.number;
		payload.patient_uuid = formData.patient_uuid;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.identification_card_number = formData.identification_card_number;
		payload.patient_address = formData.patient_address;
		payload.patient_address_local = formData.patient_address_local;
		payload.chronic_disease = formData.chronic_disease;
		payload.chronic_disease_details = formData.chronic_disease_details;
		payload.chronic_disease_details_local = formData.chronic_disease_details_local;
		payload.accident_and_surgery = formData.accident_and_surgery;
		payload.accident_and_surgery_details = formData.accident_and_surgery_details;
		payload.accident_and_surgery_details_local = formData.accident_and_surgery_details_local;
		payload.epilepsy = formData.epilepsy;
		payload.epilepsy_details = formData.epilepsy_details;
		payload.epilepsy_details_local = formData.epilepsy_details_local;
		payload.other_history = formData.other_history;
		payload.other_history_local = formData.other_history_local;
		payload.examination_location = formData.examination_location;
		payload.examination_location_local = formData.examination_location_local;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.professional_number = formData.professional_number;
		payload.medical_practice_place = formData.medical_practice_place;
		payload.medical_practice_place_local = formData.medical_practice_place_local;
		payload.doctor_address = formData.doctor_address;
		payload.doctor_address_local = formData.doctor_address_local;
		payload.on_current_date = moment(formData.on_current_date).isValid()
			? formatLocalDateTime(formData.on_current_date as string, "DD-MM-YYYY")
			: null;
		payload.visit_date = moment(formData.visit_date).isValid()
			? formatLocalDateTime(formData.visit_date as string, "DD-MM-YYYY")
			: null;
		payload.weight = formData.weight;
		payload.height = formData.height;
		payload.blood_pressure_systolic = formData.blood_pressure_systolic;
		payload.blood_pressure_diastolic = formData.blood_pressure_diastolic;
		payload.heart_rate = formData.heart_rate;
		payload.general_physical_condition = formData.general_physical_condition;
		payload.general_physical_condition_details = formData.general_physical_condition_details;
		payload.general_physical_condition_details_local = formData.general_physical_condition_details_local;
		payload.other_disease = formData.other_disease;
		payload.other_disease_local = formData.other_disease_local;
		payload.doctor_summary = formData.doctor_summary;
		payload.doctor_summary_local = formData.doctor_summary_local;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
		payload.view_language = languageData?.languageId;

		return payload;
	}
}
