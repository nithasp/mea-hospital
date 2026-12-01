import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IMasterData } from "../base/IMasterData";
import { IRoomV2 } from "../IRoomV2";
import { SchedulePlanDetail } from "./IAppointmentManagement";
import { IPreOrder } from "./IPreOrder";

export interface IPatientAppointment extends IConcurrencyRequestV2 {
  rescheduled_note: string;
  confirmed_date_time: string;
  appointment_confirm_status: number;
  organization_uuid: string;
  patient_id: number;
  patient_uuid: string;
  patient_name: string;
  visit_uuid: string;
  visit_number: number;
  parent_visit_uuid: string;
  parent_visit_number: number;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;
  doctor_uuid: string;
  doctor_name: string;
  station_uuid: string;
  station_name: string;
  appointment_type: IPatientAppointmentEnum;
  station_contact_number: string;
  lead_source: IPatientAppointmentEnum;
  appointment_source: IPatientAppointmentEnum;
  appointment_status: IPatientAppointmentEnum;
  appointment_date: string;
  appointment_start_time: string;
  appointment_end_time: string;
  appointment_note: string;
  pre_order: IPreOrder; //new-one same as IPatientOrder
  citizen_id: string | null;
  passport_id: string | null;
  scheduler_station_plan_details: SchedulePlanDetail | null;
  schedule_doctor_plan_details: SchedulePlanDetail | null;
  cancel_note:string | null;
  room_number_local: string | null;
	room_details: IRoomV2 | null;
	room_name: string | null;
	room_number: string | null;

  telemedShippingType: IMasterData;
	telemedShippingOutlet: number;
	telemedShippingPrimaryAddress: string;
	telemedShippingAddress: string;
	telemedMeetingUrl: string;
}

export interface IPatientAppointmentEnum extends IConcurrencyRequestV2 {
  name: string;
  sequence: number;
  enum_type: string;
}
