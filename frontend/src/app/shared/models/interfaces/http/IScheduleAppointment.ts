import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IRoomV2 } from "../IRoomV2";

import { IEnumData } from "./IEnumData";

export interface IScheduleAppointment extends IConcurrencyRequestV2 {
	start_time: string;
	end_time: string;
	service_day: string;
	service_date: string;
	allowed_patients: number;
	allow_over_book: number;
	slot_duration: IEnumData;
	note: string;
	schedule_master_id: number;
	summary_count: SummaryCount;
	duty_type: IEnumV2;
	duty_status: string;
	is_holiday: number;
	schedule_master_obj: ScheduleMaster;
	schedule_master_payload: IScheduleMasterDateTime | null;
	booked_patient?: any[];
  master_off_duty: number;
	off_duty_note: string | null;
	on_duty_note: string | null;
	holiday_title: string | null;
	local_holiday_title: string | null;
	room_uuid: string | null;
	room_detail: IRoomV2 | null;
}

export interface SummaryCount {
	Total: number;
	Confirmed: number;
	Cancelled: number;
}

export interface ScheduleMaster {
	station_name: string;
	duty_type: string;
	doctor_uuid: string;
	schedule_weeks: string;
	plan_type: IEnumData;
	department_name: string;
	department_uuid: string;
	frequency_repeats: number;
	type: string;
	hospital_uuid: string;
	speciality_uuid: string;
	off_duty_note: string;
	schedule_start_date: string;
	on_duty_note: string;
	id: number;
	scheduler_name: string;
	frequency_type: IEnumData;
	doctor_name: string;
	station_uuid: string;
	schedule_end_date: string;
	full_day_off: string;
	hospital_name: string;
}

export interface IScheduleMasterDateTime {
	id: number;
	request_body: IScheduleMasterServiceDate[];
}

export interface IScheduleMasterServiceDate {
	id?: number | null;
	serviceDay: string;
	serviceDate: string;
	isActive?: number | null;
	timeRequest: IScheduleMasterServiceTimings[];
}

export interface IScheduleMasterServiceTimings {
	id?: number | null;
	startTime: string;
	endTime: string;
}

export interface IScheduleHistoryLog {
	id: number;
	rescheduled_at: string;
	rescheduled_by_name: string;
	rescheduled_by_name_th: string | null;
	edit_from: string;
	reason: string;
}
