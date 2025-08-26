export interface IJavaStaff {
	id_ulid: string;
	profilepicdocid_ulid: null;
	organization_id_ulid: string;
	person_detail_id_ulid: IJavaPersonDetailIDUlid;
	employment_no: string;
	professional_number: string;
	old_staff_id: string;
	employment_start_date: null;
	employment_end_date: null;
	organization_staff_type: number;
	medical_party_type: IJavaMedicalPartyType;
	non_medical_party_type: null;
	record_version: number;
	created_at: Date;
	updated_at: Date;
	deleted_at: null;
	user_agent: string;
	created_by: string;
	updated_by: string;
	deleted_by: null;
}

export interface IJavaMedicalPartyType {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
	person_title_sex_id: number | null;
	record_version: number;
	created_at: Date;
	updated_at: Date | null;
	deleted_at: null;
	user_agent: null;
}

export interface IJavaPersonDetailIDUlid {
	id_ulid: string;
	profilepicdocid_ulid: null;
	person_title: IJavaMedicalPartyType;
	gender: IJavaMedicalPartyType;
	first_name: string;
	middle_name: null;
	last_name: string;
	translation_detail: IJavaTranslationDetail;
	dob: null;
	is_birthday_unknown: boolean;
	record_version: number;
	created_at: Date;
	updated_at: Date;
	deleted_at: null;
	created_by: string;
	updated_by: string;
	deleted_by: null;
	person_contact_details: any[];
	person_identity_details: IJavaPersonIdentityDetail[];
	age: null;
	person_full_name_th: string;
	person_full_name: string;
}

export interface IJavaPersonIdentityDetail {
	id_ulid: string;
	id: null;
	note: null;
	person_identity_type: IJavaMedicalPartyType;
	is_own_identity: boolean;
	person_relation: null;
	is_verified: boolean;
	valid_from: Date;
	valid_to: null;
	is_active: boolean;
	record_version: number;
	created_at: Date;
	updated_at: Date;
	deleted_at: null;
	created_by: string;
	updated_by: string;
	deleted_by: null;
}

export interface IJavaTranslationDetail {
	id_ulid: number;
	language_code: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	record_version: number;
	created_at: Date;
	updated_at: Date;
	deleted_at: null;
	created_by: string;
	updated_by: string;
	deleted_by: null;
	person_full_name: string;
}
