import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IScheduleMasterSchedule, ISchedulePlanDetails } from "../interfaces/http/IScheduleMasterSchedule";
import { formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { EnumV2ViewModel } from "./enum-v2.view";
import { ScheduleAppointmentDateTimeViewModal } from "./schedule-appointment.view";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { IRoomV2 } from "../interfaces/IRoomV2";

export class ScheduleMasterScheduleViewModel extends ConcurrencyRequestV2 {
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
	plan_type: EnumV2ViewModel | null;
	frequency_repeats: number;
	frequency_type: EnumV2ViewModel | null;
	scheduler_plan_details: Array<SchedulePlanDetailsViewModel>;
	slot_duration: number;
	schedule_weeks: Array<number>;
	schedule_start_date: string;
	schedule_end_date: string;
  formatted_start_date: string | null;
	formatted_end_date: string | null;
	full_day_off: boolean;
	type: string;
	off_duty_note: string;
	on_duty_note: string;
	schedule_weeks_list: Array<number>;
	schedule_master_payload: ScheduleAppointmentDateTimeViewModal | null;
	room_uuid: string | null;
	room_details: IRoomV2 | null;

	static mapFromHttpModel(httpData: IScheduleMasterSchedule): ScheduleMasterScheduleViewModel {
		const viewData = new ScheduleMasterScheduleViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.scheduler_name = httpData.scheduler_name;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.speciality_uuid = httpData.speciality_uuid;
		viewData.plan_type = httpData?.plan_type?.id ? EnumV2ViewModel.mapFromHttpModel(httpData.plan_type) : null;
		viewData.frequency_repeats = httpData.frequency_repeats;
		viewData.frequency_type = httpData?.frequency_type?.id
			? EnumV2ViewModel.mapFromHttpModel(httpData.frequency_type)
			: null;
		viewData.scheduler_plan_details = httpData.scheduler_plan_details?.map(_x =>
			SchedulePlanDetailsViewModel.mapFromHttpModel(_x)
		);
		viewData.slot_duration = httpData.slot_duration;
		viewData.schedule_weeks = httpData.schedule_weeks;
		viewData.schedule_start_date = httpData.schedule_start_date;
		viewData.schedule_end_date = httpData.schedule_end_date;
    viewData.schedule_start_date = httpData.schedule_start_date;
		viewData.schedule_end_date = httpData.schedule_end_date;
    viewData.formatted_start_date = httpData?.schedule_start_date ? parseDate(httpData.schedule_start_date, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		viewData.formatted_end_date = httpData?.schedule_end_date ? parseDate(httpData.schedule_end_date, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		viewData.full_day_off = httpData.full_day_off ? true : false;
		viewData.type = httpData.type;
		viewData.off_duty_note = httpData.off_duty_note;
		viewData.on_duty_note = httpData.on_duty_note;
		viewData.schedule_weeks_list = httpData.schedule_weeks_list;
		viewData.schedule_master_payload = httpData.schedule_master_payload
			? ScheduleAppointmentDateTimeViewModal.mapFromHttpModel(httpData.schedule_master_payload)
			: null;
		viewData.room_details = httpData.room_details;
		viewData.room_uuid = viewData.room_details?.id_ulid ?? null;

		return viewData;
	}
}

export class SchedulePlanDetailsViewModel extends ConcurrencyRequestV2 {
	start_time: string;
	end_time: string;
	service_day: string;
	service_date: string;
	allowed_patients: number;
	allow_over_book: number;
	slot_duration: EnumV2ViewModel | null;
	note: string;
	room_uuid: string | null;
	schedule_master_id: number;

	static mapFromHttpModel(httpData: ISchedulePlanDetails): SchedulePlanDetailsViewModel {
		const viewData = new SchedulePlanDetailsViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.start_time = httpData.start_time ? formatLocalDateTime(httpData?.start_time, "hh:mm") : "";
		viewData.end_time = httpData.end_time ? formatLocalDateTime(httpData?.end_time, "hh:mm") : "";
		viewData.service_day = httpData.service_day;
		viewData.service_date = httpData.service_date;
		viewData.allowed_patients = httpData.allowed_patients;
		viewData.allow_over_book = httpData.allow_over_book;
		viewData.slot_duration = httpData.slot_duration?.id ? EnumV2ViewModel.mapFromHttpModel(httpData.slot_duration) : null;
		viewData.note = httpData.note;
		viewData.schedule_master_id = httpData.schedule_master_id;
		viewData.room_uuid = httpData.room_uuid;

		return viewData;
	}
}
