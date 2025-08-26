import { IJavaPatientDetails } from "../interfaces/http/IJavaVisit";

export class JavaPatientDetailsViewModel {
	id_ulid: string;
	id: string;
	// person_detail: PersonDetail;
	persondetailid_ulid: string;
	orgpatientbillingcodeid_ulid: string;
	organizationid_ulid: string;
	msoid_ulid: string;
	note: string;
	height: number;
	weight: number;
	last_visit_datetime: string;
	is_disable: boolean;
	is_insurance_applicable: boolean;
	is_company_contract_applicable: boolean;
	is_social_security_applicable: boolean;
	is_self_pay_applicable: boolean;
	registered_on: string;
	registration_method: string;
	is_conceal_patient: boolean;
	occupation: string;
	employee_id: string;
	patient_status: number;
	deceased_on: string;
	patient_status_note: string;
	patient_status_recorded_by: string;
	is_merged_patient: boolean;
	has_merged_patient: boolean;
	has_allergy: boolean;
	has_chronic_disease: boolean;
	is_pregnant: boolean;
	is_migrated: boolean;
	mas_patient_billing_code: number;
	temp_hn: string;
	patient_registration_status: string;

	static mapFromHttpModel(httpData: IJavaPatientDetails): JavaPatientDetailsViewModel {
		const viewData = new JavaPatientDetailsViewModel();

		viewData.id_ulid = httpData.id_ulid;
		viewData.id = httpData.id;
		// viewData.person_detail = httpData.person_detail;
		viewData.persondetailid_ulid = httpData.persondetailid_ulid;
		viewData.orgpatientbillingcodeid_ulid = httpData.orgpatientbillingcodeid_ulid;
		viewData.organizationid_ulid = httpData.organizationid_ulid;
		viewData.msoid_ulid = httpData.msoid_ulid;
		viewData.note = httpData.note;
		viewData.height = httpData.height;
		viewData.weight = httpData.weight;
		viewData.last_visit_datetime = httpData.last_visit_datetime;
		viewData.is_disable = httpData.is_disable;
		viewData.is_insurance_applicable = httpData.is_insurance_applicable;
		viewData.is_company_contract_applicable = httpData.is_company_contract_applicable;
		viewData.is_social_security_applicable = httpData.is_social_security_applicable;
		viewData.is_self_pay_applicable = httpData.is_self_pay_applicable;
		viewData.registered_on = httpData.registered_on;
		viewData.registration_method = httpData.registration_method;
		viewData.is_conceal_patient = httpData.is_conceal_patient;
		viewData.occupation = httpData.occupation;
		viewData.employee_id = httpData.employee_id;
		viewData.patient_status = httpData.patient_status;
		viewData.deceased_on = httpData.deceased_on;
		viewData.patient_status_note = httpData.patient_status_note;
		viewData.patient_status_recorded_by = httpData.patient_status_recorded_by;
		viewData.is_merged_patient = httpData.is_merged_patient;
		viewData.has_merged_patient = httpData.has_merged_patient;
		viewData.has_allergy = httpData.has_allergy;
		viewData.has_chronic_disease = httpData.has_chronic_disease;
		viewData.is_pregnant = httpData.is_pregnant;
		viewData.is_migrated = httpData.is_migrated;
		viewData.mas_patient_billing_code = httpData.mas_patient_billing_code;
		viewData.temp_hn = httpData.temp_hn;
		viewData.patient_registration_status = httpData.patient_registration_status;

		return viewData;
	}
}
