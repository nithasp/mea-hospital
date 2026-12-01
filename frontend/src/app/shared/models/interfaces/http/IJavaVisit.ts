import { IOutstandingStatus } from "./IOpdBillingPayment";

export interface IJavaVisit {
	id_ulid: string;
	id: string;
	title: string;
	start_datetime: string;
	end_datetime: string;
	arrived_by: number;
	note: string;
	organizationid_ulid: string;
	msoid_ulid: string;
	deptid_ulid: string;
	treatingnursestationid_ulid: string;
	patientid_ulid: string;
	patient_details: IJavaPatientDetails;
	orgpatientbillingcodeid_ulid: string;
	tbl_patientpaymentmethods: TblPatientpaymentmethod[];
	visit_origin: number;
	visit_type: number;
	doctor_visit_status: number;
	nurse_visit_status: NurseVisitStatus;
	current_visit_status: Label;
	current_patient_location: number;
	severity: number;
	examinedoctorid_ulid: string;
	esi_score: number;
	has_medical_package: boolean;
	is_bill_paid: boolean;
	created_at: string;
	updated_at: string;
	deleted_at: string;
	deletion_reason: string;
	created_by: string;
	updated_by: string;
	deleted_by: string;
	mas_patient_billing_code: string;
	complete_reason: number;
	admit_request_id: number;
	admit_type: string;
	admission_no: number;
	ipd_patient_visit_uuid: string;
	consult_status: string;
	billing_status: number;
	department_name: string;
	station_name: string;
	doctor_name: string;
	tbl_ppmpolicies: TblPpmpolicy[];
	amount: number;
	citizen_id: string;
	passport: string;
	non_thai_id: string;
	outstanding_status: IOutstandingStatus | undefined;
  medical_service_organization: MedicalServiceOrganization;
  self_pay:boolean;
}

export interface TblPpmpolicy {
	id: number;
	mas_plan: MasPlan;
}

export interface MasPlan {
	id: number;
	company_id: string;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	reimbursement_model: enumData;
	price_parameter: enumData;
}

export interface enumData {
	id: number;
	name: string;
	sequence: number;
	enum_type: string;
	is_active: number;
}

export interface IJavaPatientDetails {
	id_ulid: string;
	id: string;
	person_detail: PersonDetail;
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
}

export interface TblPatientpaymentmethod {
	id_ulid: string;
	orgpaymentmethodid_ulid: OrgpaymentmethodidUlid;
	parentppmid_ulid: string;
	payment_method: Label;
	payment_priority: number;
	coverage_amount: number;
	note: string;
	description: string;
	is_active: boolean;
	is_selected_for_visit: boolean;
	is_verified: boolean;
}

export interface OrgpaymentmethodidUlid {
	id_ulid: string;
	organizationid_ulid: string;
	title: string;
	payment_method: Label;
	payment_method_short_code: string;
	selected_on_visit: boolean;
	note: string;
	description: string;
	is_active: boolean;
}

export interface Label {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
}

export interface TranslationDetail {
	id_ulid: number;
	language_code: string;
	first_name: string;
	middle_name: string | null;
	last_name: string | null;
	person_full_name: string;
  full_name?: string;
}

export interface PersonContactDetail {
	id: number;
	country_code: string;
	phone_num: number;
	phone_type: number;
	contact_type: number;
	is_priority_contact: boolean;
	is_active: boolean;
	contact_number: number;
}

export interface PersonDetail {
	id_ulid: string;
	profilepicdocid_ulid: ProfilePicDocIdUlid;
	person_title: Label;
	first_name: string;
	middle_name: string;
	last_name: string;
	translation_detail: TranslationDetail;
	dob: string;
	person_contact_details: PersonContactDetail[];
	age: number;
	person_full_name: string;
  full_name?: string;
}

export interface ProfilePicDocIdUlid {
	id_ulid: string;
	file_name: string;
	original_file_name: string;
	path: string;
	size_in_kb: number;
	mime_type: string;
}

export interface NurseVisitStatus {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
	person_title_sex_id: number | null;
	record_version: number;
	created_at: string;
	updated_at: string | null;
	deleted_at: string | null;
	user_agent: string | null;
}

export interface MedicalServiceOrganization {
  id_ulid: string;
  organization_id_ulid: string;
  hospital_details: HospitalDetails;
  id: string;
  title: string;
}

export interface HospitalDetails {
  id_ulid: string;
  id: string;
  title: string;
  note: string;
  tax_id: string;
  start_date: string | null;
  website: string;
  social_media_id: string;
  email: string;
  phone: string | null;
  record_version: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user_agent: string;
  created_by: string | null;
  updated_by: string;
  deleted_by: string | null;
}
