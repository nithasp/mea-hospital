import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IMedicalCodeChildObj, IMedicalCodeParentObj } from "./ICorpServiceItem";
import { IEnumData } from "./IEnumData";
import { IOrRoom } from "./IOrRoom";

export interface IORRequest extends IConcurrencyRequestV2 {
	or_request_type: number;
	operation: string;
	surgery_category: ORSurgeryCategory;
	surgery_subcategory: ORSurgeryCategory;
	priority_status: IEnumData;
	or_request_status: string;
	or_apt_status: string;
	preferred_date: string;
	preferred_time: string;
	approx_duration: string;
	patient_name: string;
	patient_id: string;
  patient_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	room_ids: IOrRoom[];
	building_uuid: string;
	building_name: string;
	department_name: string;
	department_uuid: string;
	nurse_station_name: string;
	nurse_station_id: string;
	surgeon_name: string;
	surgeon_uuid: string;
	surgeon_organization_id: string;
	co_surgeons: ORCoSurgeon[];
	anes_type: ORAnesType[];
	anesthetists: ORAnesthetist[];
	consent_form: string;
	principal_diagnosis: ORPrincipalDiagnosis;
	pre_admission_diagnosis: ORPreAdmissionDiagnosis;
	other_diagnosis: OROtherDiagnosis;
	pre_op_problem: string;
	pre_op_care_note: string;
	patient_type: string;
	appointment_type: number;
	appointment_department_name: string;
	appointment_hospital_name: string;
	appointment_hospital_uuid: string;
	appointment_department_uuid: string;
	appointment_nurse_station: string;
	appointment_doctor_name: string;
	appointment_doctor_organization_id: string;
	appointment_doctor_uuid: string;
	speciality: string;
	appointment_date: string;
	appointment_time: string;
	station_contact_number: string;
	appointment_source: string;
	lead_source: number;
	appointment_note: string;
	visit_id: string;
	visit_uuid: string;
	visit_no: string;

	admission_number: string | null;
	admission_id: number | null;
	payment_type: string | null;
  procedure_code: ORProcedureCode;
}

export interface ORAnesType {
	id: number;
  anes_type: { anes_name: string, id: number };
	anes_type_others: string;
	anes_name: string;
}

export interface ORAnesthetist {
	id?: number;
	anesthetist_name: string;
	anesthetist_organization_uuid: string;
	anesthetist_uuid: string;
}

export interface ORCoSurgeon {
	id?: number;
	co_surgeon_name: string;
	co_surgeon_organization_id: string;
	co_surgeon_uuid: string;
}

export interface ORSurgeryName {
	id: number;
	name: string;
}

export interface OROtherDiagnosis extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj[];
}

export interface ORProcedureCode extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj[];
}

export interface ORPreAdmissionDiagnosis extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj;
}

export interface ORPrincipalDiagnosis extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj;
}

export interface ORSurgeryCategory {
	id?: number;
	category_item_id?: number;
	category_name: string;
}

export interface ORMedicalCode {
	id: number;
	code_id: string;
	code_name: string;
}
