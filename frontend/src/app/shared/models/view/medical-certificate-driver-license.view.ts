import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IMedicalCertificateDriverLicense } from "../interfaces/http/IMedicalCertificateDriverLicense";

export class MedicalCertificateDriverLicenseViewModel extends ConcurrencyRequestV2 {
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
	other_history_hospital: number | null;
	other_history_hospital_details: string | null;
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		httpData: IMedicalCertificateDriverLicense,
		languageData: {
			languageId: number;
		}
	): MedicalCertificateDriverLicenseViewModel {
		let viewData = new MedicalCertificateDriverLicenseViewModel();
		viewData.id = httpData.id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.book_number = httpData.book_number;
		viewData.number = httpData.number;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_name_local = httpData.patient_name_local;
		viewData.identification_card_number = httpData.identification_card_number;
		viewData.patient_address = httpData.patient_address;
		viewData.patient_address_local = httpData.patient_address_local;
		viewData.chronic_disease = httpData.chronic_disease;
		viewData.chronic_disease_details = httpData.chronic_disease_details;
		viewData.chronic_disease_details_local = httpData.chronic_disease_details_local;
		viewData.accident_and_surgery = httpData.accident_and_surgery;
		viewData.accident_and_surgery_details = httpData.accident_and_surgery_details;
		viewData.accident_and_surgery_details_local = httpData.accident_and_surgery_details_local;
		viewData.epilepsy = httpData.epilepsy;
		viewData.epilepsy_details = httpData.epilepsy_details;
		viewData.epilepsy_details_local = httpData.epilepsy_details_local;
		viewData.other_history = httpData.other_history;
		viewData.other_history_local = httpData.other_history_local;
		viewData.examination_location = httpData.examination_location;
		viewData.examination_location_local = httpData.examination_location_local;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_name_local = httpData.doctor_name_local;
		viewData.professional_number = httpData.professional_number;
		viewData.medical_practice_place = httpData.medical_practice_place;
		viewData.medical_practice_place_local = httpData.medical_practice_place_local;
		viewData.doctor_address = httpData.doctor_address;
		viewData.doctor_address_local = httpData.doctor_address_local;
		viewData.on_current_date = httpData.on_current_date;
		viewData.visit_date = httpData.visit_date;
		viewData.weight = httpData.weight;
		viewData.height = httpData.height;
		viewData.blood_pressure_systolic = httpData.blood_pressure_systolic;
		viewData.blood_pressure_diastolic = httpData.blood_pressure_diastolic;
		viewData.heart_rate = httpData.heart_rate;
		viewData.general_physical_condition = httpData.general_physical_condition;
		viewData.general_physical_condition_details = httpData.general_physical_condition_details;
		viewData.general_physical_condition_details_local = httpData.general_physical_condition_details_local;
		viewData.other_disease = httpData.other_disease;
		viewData.other_disease_local = httpData.other_disease_local;
		viewData.doctor_summary = httpData.doctor_summary;
		viewData.doctor_summary_local = httpData.doctor_summary_local;
		viewData.view_language = httpData?.view_language.id;
		viewData.other_history_hospital = httpData.other_history_hospital;
		viewData.other_history_hospital_details = httpData.other_history_hospital_details;
		viewData.admission_number = httpData.admission_number;
		viewData.admission_id = httpData.admission_id;

		return viewData;
	}
}
