import { formatTime } from '@shared/functions/date.functions';
import { convertTo24Hour, formatLocalDate } from "@shared/functions";
import { ScheduleMasterScheduleFormModel, SchedulePlanEditFormModel, SchedulePlanFormModel, TimeRequestFormModel } from "../forms/schedule-master-schedule.form";

export class ScheduleMasterSchedulePayload {
  id?: number | null;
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
  plan_type: number | undefined;
  frequency_repeats: number;
  frequency_type: number | undefined;
  scheduler_plan_details: SchedulerPlanDetailPayload[];
  slot_duration: number;
  schedule_weeks: any[];
  allowed_patients: number;
  allow_over_book: number;
  schedule_start_date: string;
  schedule_end_date: string;
  note: string;
	reason?: string;
	is_reschedule?: boolean;
	room_uuid: string | null;

  static mapFromFormModel(formData: ScheduleMasterScheduleFormModel, reason?: string, is_reschedule?: boolean): ScheduleMasterSchedulePayload {
    const payload = new ScheduleMasterSchedulePayload();

    payload.id = formData.id;
    payload.scheduler_name = formData.scheduler_name;
    payload.hospital_uuid = formData.hospital_uuid;
    payload.hospital_name = formData.hospital_name;
    payload.department_uuid = formData.department_uuid;
    payload.department_name = formData.department_name;
    payload.doctor_uuid = formData.doctor_uuid;
    payload.doctor_name = formData.doctor_name;
    payload.station_uuid = formData.station_uuid;
    payload.station_name = formData.station_name;
    payload.speciality_uuid = formData.speciality_uuid;
    payload.plan_type = formData.plan_type;
    payload.frequency_repeats = Number(formData.frequency_repeats);
    payload.frequency_type = formData.frequency_type;
    payload.scheduler_plan_details = (formData.scheduler_plan_details as any).map((_x: any) => SchedulerPlanDetailPayload.mapFromFormModel(_x, formData.room_uuid));
    payload.slot_duration = formData.slot_duration;
    payload.schedule_weeks = formData.schedule_weeks;
    payload.allowed_patients = formData.allowed_patients;
    payload.allow_over_book = Number(formData.allow_over_book);
    payload.schedule_start_date = formData.schedule_start_date ? formatLocalDate(formData.schedule_start_date, "DD-MM-YYYY") : "";
    payload.schedule_end_date = formData.schedule_end_date ? formatLocalDate(formData.schedule_end_date, "DD-MM-YYYY") : "";
    payload.note = formData.note;
		payload.reason = reason;
		payload.is_reschedule = is_reschedule;
		payload.room_uuid = formData.room_uuid;

    return payload;
  }
}

export class SchedulerPlanDetailPayload {
  service_day: string;
  service_date: string;
  time_request: Array<{ start_time: string; end_time: string }>;
	room_uuid: string | null;

  static mapFromFormModel(formData: SchedulePlanFormModel, room_uuid: string | null): SchedulerPlanDetailPayload {
    const payload = new SchedulerPlanDetailPayload();

    payload.service_day = formData.service_day;
    payload.service_date = formData.service_date ? formatLocalDate(formData.service_date, "DD-MM-YYYY") : "";
    payload.time_request = (formData.time_request as any).map((_x: any) => TimeRequestPayload.mapFromFormModel(_x));
		payload.room_uuid = formData.room_uuid ?? room_uuid;
    return payload;
  }
}

export class SchedulerPlanDetailEditPayload {
  id: number;
  slot_duration: number | null;
  start_time: string;
  end_time: string;
  service_date: string;
  allowed_patients: number;
  allow_over_book: number;
  note: string;
	reason?: string;
	is_reschedule?: boolean;
	room_uuid: string | null;

  static mapFromFormModel(formData: SchedulePlanEditFormModel, reason?: string, is_reschedule?: boolean): SchedulerPlanDetailEditPayload {
    const payload = new SchedulerPlanDetailEditPayload();

    payload.service_date = formData.service_date ? formatLocalDate(formData.service_date, "DD-MM-YYYY") : "";
    payload.start_time = formatTime(formData.start_time);
    payload.end_time = formatTime(formData.end_time);
    payload.slot_duration = formData.slot_duration;
    payload.allowed_patients = formData.allowed_patients;
    payload.allow_over_book = Number(formData.allow_over_book);
    payload.note = formData.note;
    payload.room_uuid = formData.room_uuid;
    return payload;
  }
}

export class TimeRequestPayload {

  start_time: string;
  end_time: string;

  static mapFromFormModel(formData: TimeRequestFormModel): TimeRequestPayload {
    const payload = new TimeRequestPayload();

    payload.start_time = formData.start_time;
    payload.end_time = formData.end_time;
    return payload;
  }
}
