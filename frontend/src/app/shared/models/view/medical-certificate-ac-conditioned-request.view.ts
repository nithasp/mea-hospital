import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IMedicalCertificateAcConditionedRequest } from "../interfaces/http/IMedicalCertificateAcConditionedRequest";

export class MedicalCertificateAcConditionedRequestViewModel extends ConcurrencyRequestV2 {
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
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		httpData: IMedicalCertificateAcConditionedRequest
	): MedicalCertificateAcConditionedRequestViewModel {
		let viewData = new MedicalCertificateAcConditionedRequestViewModel();
		viewData.id = httpData.id;
		viewData.employee_id = httpData.employee_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.is_employee = httpData.is_employee;
		viewData.is_contractor = httpData.is_contractor;
		viewData.affiliated_company = httpData.affiliated_company;
		viewData.affiliated_company_local = httpData.affiliated_company_local;
		viewData.visit_date = httpData.visit_date;
		viewData.weight = httpData.weight;
		viewData.height = httpData.height;
		viewData.bmi = httpData.bmi;
		viewData.blood_pressure_systolic1 = httpData.blood_pressure_systolic1;
		viewData.blood_pressure_diastolic1 = httpData.blood_pressure_diastolic1;
		viewData.blood_pressure_systolic2 = httpData.blood_pressure_systolic2;
		viewData.blood_pressure_diastolic2 = httpData.blood_pressure_diastolic2;
		viewData.heart_rate = httpData.heart_rate;
		viewData.respiratory_heart_condition = httpData.respiratory_heart_condition;
		viewData.coronary_heart_disease = httpData.coronary_heart_disease;
		viewData.other_abnormalities = httpData.other_abnormalities;
		viewData.health_checkup = httpData.health_checkup;
		viewData.cbc = httpData.cbc;
		viewData.chest_xray = httpData.chest_xray;
		viewData.spironmetry = httpData.spironmetry;
		viewData.ekg = httpData.ekg;
		viewData.coronary_heart_disease_details = httpData.coronary_heart_disease_details;
		viewData.coronary_heart_disease_details_local = httpData.coronary_heart_disease_details_local;
		viewData.other_abnormalities_details = httpData.other_abnormalities_details;
		viewData.other_abnormalities_details_local = httpData.other_abnormalities_details_local;
		viewData.health_checkup_details = httpData.health_checkup_details;
		viewData.health_checkup_details_local = httpData.health_checkup_details_local;
		viewData.cbc_details = httpData.cbc_details;
		viewData.cbc_details_local = httpData.cbc_details_local;
		viewData.chest_xray_details = httpData.chest_xray_details;
		viewData.chest_xray_details_local = httpData.chest_xray_details_local;
		viewData.spironmetry_details = httpData.spironmetry_details;
		viewData.spironmetry_details_local = httpData.spironmetry_details_local;
		viewData.ekg_details = httpData.ekg_details;
		viewData.ekg_details_local = httpData.ekg_details_local;
		viewData.other_note = httpData.other_note;
		viewData.other_note_local = httpData.other_note_local;
		viewData.risk_factor_air_condition = httpData.risk_factor_air_condition;
		viewData.risk_factor_poor_ventilation = httpData.risk_factor_poor_ventilation;
		viewData.prohibit_poor_ventilation = httpData.prohibit_poor_ventilation;
		viewData.risk_factor_poor_ventilation_details = httpData.risk_factor_poor_ventilation_details;
		viewData.risk_factor_poor_ventilation_details_local = httpData.risk_factor_poor_ventilation_details_local;
		viewData.prohibit_poor_ventilation_details = httpData.prohibit_poor_ventilation_details;
		viewData.prohibit_poor_ventilation_details_local = httpData.prohibit_poor_ventilation_details_local;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_name_local = httpData.doctor_name_local;
		viewData.professional_number = httpData.professional_number;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_name_local = httpData.patient_name_local;
		viewData.asthma_epilepsy_other_heart_disease_history = httpData.asthma_epilepsy_other_heart_disease_history;
		viewData.asthma_epilepsy_other_heart_disease_history_details =
			httpData.asthma_epilepsy_other_heart_disease_history_details;
		viewData.asthma_epilepsy_other_heart_disease_history_details_local =
			httpData.asthma_epilepsy_other_heart_disease_history_details_local;
		viewData.no_asthma_epilepsy_heart_disease_history = httpData.no_asthma_epilepsy_heart_disease_history;
		viewData.no_asthma_epilepsy_heart_disease_history_details =
			httpData.no_asthma_epilepsy_heart_disease_history_details;
		viewData.no_asthma_epilepsy_heart_disease_history_details_local =
			httpData.no_asthma_epilepsy_heart_disease_history_details_local;

		viewData.admission_number = httpData.admission_number;
		viewData.admission_id = httpData.admission_id;

		return viewData;
	}
}
