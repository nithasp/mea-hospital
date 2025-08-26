import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IRoomV2 } from "../IRoomV2";
import { IScheduleMasterDateTime } from "./IScheduleAppointment";

export interface IScheduleMasterSchedule extends IConcurrencyRequestV2 {
  scheduler_name: string;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;
  doctor_uuid: string;
  doctor_name: string;
  station_uuid: string;
  station_name: string;
  speciality_uuid: string;
  plan_type: IEnumV2;
  frequency_repeats: number;
  frequency_type: IEnumV2;
  scheduler_plan_details: Array<ISchedulePlanDetails>;
  slot_duration: number;
  schedule_weeks: Array<number>;
  schedule_start_date: string;
  schedule_end_date: string;
  full_day_off: boolean;
  type: string;
  off_duty_note: string;
  on_duty_note: string;
  schedule_weeks_list: Array<number>;
  schedule_master_payload: IScheduleMasterDateTime | null;
  room_uuid: string | null;
	room_details: IRoomV2 | null;
}

export interface ISchedulePlanDetails extends IConcurrencyRequestV2 {
  start_time: string;
  end_time: string;
  service_day: string;
  service_date: string;
  allowed_patients: number;
  allow_over_book: number;
  slot_duration: IEnumV2;
  note: string;
  schedule_master_id: number;
	room_uuid: string | null;
}

