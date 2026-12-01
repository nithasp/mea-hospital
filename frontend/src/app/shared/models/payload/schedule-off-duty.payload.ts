import { formatDate, formatTime } from "@shared/functions/date.functions";
import { OffDutyFormModel } from "../forms/schedule-off-duty.form";

export class ScheduleOffDutyPayload {
	id: number;
	hospital_uuid: string;
	department_uuid: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	is_active: number;
	duty_type: number;
	schedule_start_date: string | null;
	schedule_end_date: string | null;
	duty_start_time: string | null;
	duty_end_time: string | null;
	off_duty_note: string;
	full_day_off: number;

	static mapFromFormModel(formData: OffDutyFormModel): ScheduleOffDutyPayload {
		const payload = new ScheduleOffDutyPayload();
		payload.id = formData.id;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.department_uuid = formData.department_uuid;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.station_uuid = formData.station_uuid;
		payload.station_name = formData.station_name;
		payload.is_active = formData.is_active;
		payload.duty_type = formData.duty_type;

		payload.schedule_start_date = formData?.schedule_start_date
			? formatDate(formData.schedule_start_date, "DD-MM-YYYY")
			: null;
		payload.schedule_end_date = formData?.schedule_end_date
			? formatDate(formData.schedule_end_date, "DD-MM-YYYY")
			: null;
		payload.duty_start_time = formData.duty_start_time;
		payload.duty_end_time = formData.duty_end_time;
		payload.off_duty_note = formData.off_duty_note;
		payload.full_day_off = Number(formData.full_day_off);

		return payload;
	}
}
