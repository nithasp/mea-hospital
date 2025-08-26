import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IMasterData } from "../base/IMasterData";
import { IRoomV2 } from "../IRoomV2";

import { IEnumData } from "./IEnumData";
import { IDiagnosis } from "./IExaminationNote";
import { TranslationDetail } from "./IJavaVisit";
import { IPreOrder } from "./IPreOrder";

export interface SchedulePlanDetail extends IConcurrencyRequestV2 {
	start_time: string | null;
	end_time: string | null;
	service_day: string | null;
	service_date: string | null;
	allowed_patients: any | null;
	allow_over_book: any | null;
	slot_duration: string | null;
	note: string | null;
	schedule_master_id: number | null;
	is_holiday: number | null;
	duty_type: IEnumData | null;
	booked_patient: any | null;
	summary_count: any | null;
	schedule_master_obj: any | null;
}

export interface IAppointmentManagement extends IConcurrencyRequestV2 {
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_uuid: string | null;
	visit_number: number | null;
	admission_number: number | null;
	parent_visit_uuid: string;
	parent_visit_number: number;
	hospital_uuid: string;
	organization_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	station_contact_number: string;
  room_number: string;
	doctor_uuid: string;
	doctor_name: string;
	schedule_plan_id: number | null;
	appointment_type: IEnumV2;
	appointment_status: IEnumV2;
	appointment_source: IEnumV2;
	lead_source: LeadSource;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string | null;
	cancel_note: string | null;
	is_active: number;
	pre_order: IPreOrder;
	temp_hn: string | null;
	patient_registration_status: PatientRegistrationStatus;
	appointment_confirm_status: number;
	rescheduled_note: string;
	patient_details: IAppointmentManagementPatientDetails;
	scheduled_by_name?: string;
	confirmed_date_time: string | null;
	person_contact_number: string | null;
	person_contact_number_country_code: string | null;
	scheduler_station_plan_details: SchedulePlanDetail | null;
	schedule_doctor_plan_details: SchedulePlanDetail | null;
	citizen_id: string | null;
	tbl_patient_appointment: TblPatientAppointment | null;
	passport_id: string | null;
  diagnosis_list?: IDiagnosis[];
	lab_total_count: number | null;
	lab_completed_count: number | null;
	radiology_total_count: number | null;
	radiology_completed_count: number | null;
	room_details: IRoomV2 | null;
}

interface IAppointmentManagementPatientDetails extends IConcurrencyRequestV2 {
	id_ulid: string;
	persondetailid_ulid: string;
	orgpatientbillingcodeid_ulid: string;
	organizationid_ulid: string;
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
	registration_method: number;
	is_conceal_patient: boolean;
	occupation: string;
	employee_id: number;
	employee_position: number;
	branch_employee: any;
	patient_status: number;
	patient_status_note: string;
	patient_status_recorded_by: string;
	is_merged_patient: boolean;
	has_merged_patient: boolean;
	has_allergy: boolean;
	has_chronic_disease: boolean;
	is_pregnant: boolean;
	opd_medical_record_doc_status: IMasterData;
	ipd_medical_record_doc_status: IMasterData;
	is_migrated: boolean;
	record_version: number;
	deletion_reason: string;
	user_agent: string;
	mas_patient_billing_code: string;
	temp_hn: string;
	patient_registration_status: PatientRegistrationStatus;
	person_detail: PersonDetail;
}

interface TblPatientAppointment extends IConcurrencyRequestV2 {
	id_ulid: string;
	booked_datetime: string;
	bookedbyid_ulid: string;
	scheduled_start_datetime: string;
	scheduled_end_datetime: string;
	actual_start_datetime: string;
	actual_end_datetime: string;
	note: any;
	organizationid_ulid: string;
	deptid_ulid: string;
	treatingnursestationid_ulid: string;
	patientid_ulid: string;
	orgpatientbillingcodeid_ulid: any;
	patientvisitid_ulid: any;
	auto_charge: any;
	appointment_origin: number;
	appointment_type: number;
	appointment_status: number;
	severity: number;
	examinedoctorid_ulid: string;
	is_conceal_appointment: number;
	is_visit_generated: number;
	record_version: number;
	user_agent: any;
	maspatientbillingcode_id: any;
	temp_hn: string;
	patient_registration_status: number;
	tbl_patientpaymentmethods: {
		payment_method_short_code: string;
	}[];
	MsoId_Ulid: string;
}

interface PersonDetail extends IConcurrencyRequestV2 {
	id_ulid: string;
	person_title: number;
	first_name: string;
	middle_name: string;
	last_name: string;
	dob: string;
	record_version: number;
	person_contact_details?: any;
  person_full_name: string;
  translation_detail: TranslationDetail;
}

export interface AppointmentType extends IConcurrencyRequestV2 {
	name: string;
	sequence: number;
	enum_type: string;
}

export interface LeadSource extends IConcurrencyRequestV2 {
	name: string;
	sequence: number;
	enum_type: string;
}

export interface PatientRegistrationStatus extends IConcurrencyRequestV2 {
	name: string;
	sequence: number;
	enum_type: string;
}
