import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { AdmitRequestEnumResponse, AdmitRequestRoomType, AdmitRequestWardInfo, IBookedBed } from "./IAdmitRequest";
import { Diagnosis } from "./IDiagnosis";
import { IEnumData } from "./IEnumData";

export interface IVitalSign extends IConcurrencyRequestV2 {
  vital_sign_ipds: VitalSignIpd[]
  vital_fluid_intakes: VitalFluidIntake[]
  vital_fluid_outputs: VitalFluidOutput[]
  other_vital_infos: OtherVitalInfo[]
  add_event_ipds: AddEventIpd[]
}

export interface VitalSignIpd extends IConcurrencyRequestV2 {
  date: string;
  time: string;
  temp: string;
  pr: string;
  rr: string;
  sp_o2: string;
  systolic: string;
  diastolic: string;
  pain_scale: number;
  patient_admission_dto: PatientAdmission;
  isDisabledData: boolean;
}

export interface PatientAdmission extends IConcurrencyRequestV2 {
  patient_id: string;
  patient_uuid: string;
  patient_name: string;
  employee_id: string;
  citizen_id: string;
  profile_pic: string;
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
  is_hold: number;
  admission_no: number;
  admission_ref: string;
  room_types: { id: number; room: AdmitRequestRoomType }[];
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
  visit_id: number;
  visit_uuid: string;
  admit_diagnosis: Diagnosis[];
  gender: string;
  age: string;
  payer_type: string;
  date_of_birth: string;
  billing_status: IEnumData;
  is_admitted: boolean;
  is_started_treatment: boolean;
  is_locked: number;
}

export interface VitalFluidIntake extends IConcurrencyRequestV2 {
  date: string;
  oral_fluid_one: number;
  oral_fluid_two: number;
  oral_fluid_three: number;
  feeding_one: number;
  feeding_two: number;
  feeding_three: number;
  parenteral_one: number;
  parenteral_two: number;
  parenteral_three: number;
  others_field_name_one: string;
  others_field_name_two: string;
  others_field_one_value_one: number;
  others_field_one_value_two: number;
  others_field_one_value_three: number;
  others_field_two_value_one: number;
  others_field_two_value_two: number;
  others_field_two_value_three: number;
}

export interface VitalFluidOutput extends IConcurrencyRequestV2 {
  date: string;
  urine_one: number;
  urine_two: number;
  urine_three: number;
  emesis_one: number;
  emesis_two: number;
  emesis_three: number;
  drainage_one: number;
  drainage_two: number;
  drainage_three: number;
  others_field_name_one: string;
  others_field_name_two: string;
  others_field_one_value_one: number;
  others_field_one_value_two: number;
  others_field_one_value_three: number;
  others_field_two_value_one: number;
  others_field_two_value_two: number;
  others_field_two_value_three: number;
}

export interface OtherVitalInfo extends IConcurrencyRequestV2 {
  date: string;
  urine_one: string;
  urine_two: string;
  stool_one: string;
  stool_two: string;
  diet: string;
  weight_one: number;
  weight_two: number;
  height_one: number;
  height_two: number;
  others_field_name: string;
  others_value_one: string;
  others_value_two: string;
}

export interface AddEventIpd extends IConcurrencyRequestV2 {
  date: string
  time: string
  event: IEnumData
  note: string
  isDisabledData: boolean;
}