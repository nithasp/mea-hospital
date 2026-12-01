import { OpdOrRequestModuleEnum } from "@shared/enums/opd-or-request-module.enum";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IMedicalCodeChildObj, IMedicalCodeParentObj } from "./ICorpServiceItem";
import { IEnumData } from "./IEnumData";
import { ORSurgeryCategory } from "./IORRequest";
import { IOrRoom } from "./IOrRoom";
import { OpdOrRequestOperationEnum } from "@shared/enums/opd-or-request-operation.enum";

export interface IORReviews extends IConcurrencyRequestV2 {
	or_request_type: IEnumData;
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
	patient_uuid: string;
	patient_id: string;
	hospital_uuid: string;
	hospital_name: string;
	building_uuid: string;
	building_name: string;
	room_ids: IOrRoom[];
	schedule_status: { enum_type: string; id: number; is_active: number; name: string; sequence: number };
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
	cancel_request_note: string;

	admission_number: string | null;
	admission_id: number | null;
	payment_type: string | null;

	images_obj: Array<IOrImageObj> | null;
}

export interface ORAnesType {
	id: number;
	anes_type: { anes_name: string; id: number };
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

export interface ORPreAdmissionDiagnosis extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj;
}

export interface ORPrincipalDiagnosis extends IConcurrencyRequestV2 {
	medical_code_parent: IMedicalCodeParentObj;
	medical_code_child: IMedicalCodeChildObj;
}

export interface IOrImageObj extends IConcurrencyRequestV2 {
  file_name: string;
  file_path: string;
  module: OpdOrRequestModuleEnum;
  original_file_name: string;
  parent_id: number;
  thumbnail_file_name: string;
  thumbnail_path: string;
  type: OpdOrRequestOperationEnum;
}