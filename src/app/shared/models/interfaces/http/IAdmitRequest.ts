import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IAttachmentV2 } from "./IAttachmentV2";
import { IWardSetupBed } from "./IWardSetupBed";
import { IRoomType } from "./IRoomType";
import { IMasterData } from "../base/IMasterData";
import { IPreOrder } from "./IPreOrder";

export interface IAdmitRequest extends IConcurrencyRequestV2 {
	admission_ref: string | null;
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	profile_pic: string;
	citizen_id: string;
	employee_id: string;
	visit_id: number;
	visit_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	cancel_note: string;
	room_types: { id: number; room: IRoomType }[];
	ward_infos: { id: number; ward: AdmitRequestWardInfo }[];
	admit_type: AdmitRequestEnumResponse;
	patient_status: number;
	severity_status: AdmitRequestEnumResponse;
	admit_status: AdmitRequestEnumResponse;
	start_date: string;
	start_time: string;
	is_active: number;
	admit_note: string;
	booked_beds: IBookedBed[];
	admit_diagnosis: Array<IDiagnosis> | null;
	patient_details: IPatientDetails;
	pre_order: IPreOrder;
}

export interface IDiagnosis {
	id: number;
	admission_request_id: number;
	mas_medical_code_parent_id: number;
	mas_medical_code_parent_code_name: string;
	mas_medical_code_parent_code_id: string;
	mas_medical_code_child_regional_name: string;
	mas_medical_code_child_english_name: string;
	mas_medical_code_child_id: number;
	mas_medical_code_child_code_id: string;
	created_at: string;
	updated_at: string;
	deleted_at: any;
	created_by: string;
	updated_by: string;
	deleted_by: any;
	created_by_name: any;
	updated_by_name: any;
	deleted_by_name: any;
}

export interface IPatientDetails {
	id_ulid: string;
	person_detail: IPatientPersonDetails;
}

export interface IPatientPersonDetails extends IPersonNameDetails {
	translation_detail: IPersonNameDetails;
	person_title: IMasterData;
	profilepicdocid_ulid?: IPatientProfilePic;
}

export interface IPersonNameDetails {
	first_name: string;
	middle_name: string;
	last_name: string;
	person_full_name: string | null;
}

export interface IPatientProfilePic {
	path: string;
}

export interface AdmitRequestRoomType extends IConcurrencyRequestV2 {
	id: number;
	room_type: string | null;
}

export interface AdmitRequestWardInfo extends IConcurrencyRequestV2 {
	ward_name: string;
	hospital_uuid: string;
	hospital_name: string;
	building_uuid: string;
	building_name: string;
	floor_uuid: string;
	floor_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	pharmacy_outlet: number;
	lab_outlet: number;
	radiology_outlet: number;
	is_active: number;
	room_type_list: AdmitRequestEnumResponse[];
}

export interface AdmitRequestEnumResponse extends IConcurrencyRequestV2 {
	name: string;
	name_local: string | null;
	sequence: number;
	enum_type: string;
}

export interface IBookedBed extends IConcurrencyRequestV2 {
	note: string;
	bed_info: IWardSetupBed;
	images: IAttachmentV2;
}
