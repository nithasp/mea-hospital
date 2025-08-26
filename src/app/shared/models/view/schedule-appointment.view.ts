import { formatLocalDateTime, parseDate } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import {
	IScheduleAppointment,
	IScheduleHistoryLog,
	IScheduleMasterDateTime,
	IScheduleMasterServiceDate,
	IScheduleMasterServiceTimings,
	ScheduleMaster
} from "../interfaces/http/IScheduleAppointment";

import { EnumV2ViewModel } from "./enum-v2.view";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { IRoomV2 } from "../interfaces/IRoomV2";

export class ScheduleAppointmentViewModal extends ConcurrencyRequestV2 {
	start_time: string;
	end_time: string;
	plan_start_time: string;
	plan_end_time: string;
	service_day: string;
	service_date: string;
	allowed_patients: number;
	allow_over_book: number;
	slot_duration: IEnumData;
	note: string;
	schedule_master_id: number;
	summary_count: SummaryCount;
	total: number;
	confirmed: number;
	cancelled: number;
	hospital_name: string;
	hospital_uuid: string;
	department_name: string;
	department_uuid: string;
	station_name: string;
	station_uuid: string;
	staff_id: string;
	staff_uuid: string;
	staff_name: string;
	schedule_status: EnumV2ViewModel;
	schedule_name: string;
	resource_status: EnumV2ViewModel;
	role_uuid: string;
	role_name: string;
	hospitals: Array<string>;
	departments: Array<string>;
	speciality: Array<string>;
	schedule_master_obj: ScheduleMaster;
	schedule_master_payload: ScheduleAppointmentDateTimeViewModal | null;
	schedule_weeks: number[];
	duty_type: EnumV2ViewModel | null;
	duty_status: string;
	is_holiday: number;
	booked_patient?: { mas_schedule_id: number; start_time: string; end_time: string; count: number }[];
  master_off_duty: number;
	off_duty_note: string | null;
	on_duty_note: string | null;
	holiday_title: string | null;
	local_holiday_title: string | null;
	room_uuid: string | null;
	room_details: IRoomV2 | null;

	static mapFromHttpModel(httpData: IScheduleAppointment, isStation: boolean = false): ScheduleAppointmentViewModal {
		const viewData = new ScheduleAppointmentViewModal();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		if (isStation) {
			viewData.start_time = `${parseDate(httpData.service_date, "DD-MM-YYYY", "YYYY-MM-DD")} ${httpData.start_time}`;
			viewData.end_time = `${parseDate(httpData.service_date, "DD-MM-YYYY", "YYYY-MM-DD")} ${httpData.end_time}`;
		} else {
			viewData.start_time = `${parseDate(httpData.service_date, "YYYY-MM-DD", "YYYY-MM-DD")} ${httpData.start_time}`;
			viewData.end_time = `${parseDate(httpData.service_date, "YYYY-MM-DD", "YYYY-MM-DD")} ${httpData.end_time}`;
		}

		viewData.plan_start_time = httpData.start_time ? parseDate(httpData?.start_time, "HH:mm:ss", "hh:mm a") : "";
		viewData.plan_end_time = httpData.end_time ? parseDate(httpData?.end_time, "HH:mm:ss", "hh:mm a") : "";

		if (isStation) {
			viewData.service_date = `${parseDate(httpData.service_date, "DD-MM-YYYY", "YYYY-MM-DD")}`;
		} else {
			viewData.service_date = httpData.service_date;
		}

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.note = httpData.note;
		viewData.total = httpData.summary_count.Total;
		viewData.confirmed = httpData.summary_count.Confirmed;
		viewData.cancelled = httpData.summary_count.Cancelled;
		viewData.staff_name = httpData.schedule_master_obj?.doctor_name;
		viewData.staff_uuid = httpData.schedule_master_obj?.doctor_uuid;
		viewData.hospital_name = httpData.schedule_master_obj?.hospital_name;
		viewData.department_name = httpData.schedule_master_obj?.department_name;
		viewData.department_uuid = httpData.schedule_master_obj?.department_uuid;
		viewData.station_name = httpData.schedule_master_obj?.station_name;
		viewData.station_uuid = httpData.schedule_master_obj?.station_uuid;
		viewData.staff_id = httpData.schedule_master_obj?.doctor_uuid;
		viewData.hospital_uuid = httpData.schedule_master_obj?.hospital_uuid;
		viewData.schedule_name = httpData.schedule_master_obj?.scheduler_name;
		viewData.schedule_master_obj = httpData.schedule_master_obj ?? {};

		try {
			viewData.schedule_weeks = JSON.parse(httpData.schedule_master_obj?.schedule_weeks) ?? [];
		} catch (error) {
			viewData.schedule_weeks = [];
		}

		viewData.allow_over_book = httpData.allow_over_book;
		viewData.allowed_patients = httpData.allowed_patients;
		viewData.note = httpData.note;
		viewData.slot_duration = httpData.slot_duration;
		viewData.schedule_master_payload = httpData.schedule_master_payload
			? ScheduleAppointmentDateTimeViewModal.mapFromHttpModel(httpData.schedule_master_payload)
			: null;

		viewData.duty_status = httpData.duty_status;
		viewData.duty_type = httpData.duty_type ? EnumV2ViewModel.mapFromHttpModel(httpData.duty_type) : null;
		viewData.is_holiday = httpData.is_holiday;
		viewData.booked_patient = httpData.booked_patient ?? [];
		viewData.master_off_duty = httpData.master_off_duty;
		viewData.off_duty_note = httpData.off_duty_note;
		viewData.on_duty_note = httpData.on_duty_note;
		viewData.holiday_title = httpData.holiday_title;
		viewData.local_holiday_title = httpData.local_holiday_title;
		viewData.room_uuid = httpData.room_detail?.id_ulid ?? null;
		viewData.room_details = httpData.room_detail;

		return viewData;
	}
}

export interface SummaryCount {
	Total: number;
	Confirmed: number;
	Cancelled: number;
}

export class ScheduleAppointmentDateTimeViewModal {
	id: number;
	service_dates: ScheduleMasterServiceDateViewModel[];

	static mapFromHttpModel(httpData: IScheduleMasterDateTime): ScheduleAppointmentDateTimeViewModal {
		const viewData = new ScheduleAppointmentDateTimeViewModal();

		viewData.id = httpData.id;
		viewData.service_dates =
			httpData?.request_body?.map(row => ScheduleMasterServiceDateViewModel.mapFromHttpModel(row)) ?? [];

		return viewData;
	}
}

class ScheduleMasterServiceDateViewModel {
	id?: number | null;
	service_day: string;
	service_date: string;
	is_active?: number | null;
	time_request: ScheduleMasterServiceTimingsViewModel[];

	static mapFromHttpModel(httpData: IScheduleMasterServiceDate): ScheduleMasterServiceDateViewModel {
		const viewData = new ScheduleMasterServiceDateViewModel();

		viewData.id = httpData.id;
		viewData.service_day = httpData.serviceDay;
		viewData.service_date = httpData.serviceDate;
		viewData.is_active = httpData.isActive;
		viewData.time_request =
			httpData?.timeRequest?.map(row => ScheduleMasterServiceTimingsViewModel.mapFromHttpModel(row)) ?? [];

		return viewData;
	}
}

export class ScheduleMasterServiceTimingsViewModel {
	id?: number | null;
	start_time: string;
	end_time: string;

	static mapFromHttpModel(httpData: IScheduleMasterServiceTimings): ScheduleMasterServiceTimingsViewModel {
		const viewData = new ScheduleMasterServiceTimingsViewModel();

		viewData.id = httpData.id;
		viewData.start_time = httpData.startTime;
		viewData.end_time = httpData.endTime;

		return viewData;
	}
}

export class ScheduleHistoryLogViewModel {
	id: number;
	rescheduled_at: string;
	rescheduled_by_name: string;
	rescheduled_by_name_th: string | null;
	edit_from: string;
	reason: string;
	panelExpanded: boolean;

	static mapFromHttpModel(httpData: IScheduleHistoryLog): ScheduleHistoryLogViewModel {
		const viewData = new ScheduleHistoryLogViewModel();

		viewData.id = httpData.id;
		viewData.rescheduled_at = httpData.rescheduled_at;
		viewData.rescheduled_by_name = httpData.rescheduled_by_name;
		viewData.rescheduled_by_name_th = httpData.rescheduled_by_name_th;
		viewData.edit_from = httpData.edit_from;
		viewData.reason = httpData.reason;
		viewData.panelExpanded = false;

		return viewData;
	}
}
