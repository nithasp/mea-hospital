import { FormGroup } from "@angular/forms";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { formatLocalDateTime, formatTime } from "@shared/functions";
import { IAppointmentManagementDetailForm } from "../forms/appointment-management-detail.form";
import { AppointmentManagementPatientAppointmentForm } from "../forms/appointment-management-patient-appointment.form";
import { PreOrderPayload } from "./patient-appointment.payload";

export interface IAppointmentManagementPayload {
	organization_uuid: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	parent_visit_uuid: string | null | undefined;
	parent_visit_number: number | null | undefined;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	appointment_type: number;
	station_contact_number: string;
  room_number: string | null;
  room_name: string | null;
	lead_source: number;
	appointment_source: number;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string | null | undefined;
	patient_registration_status: number;
	pre_order_request: PreOrderPayload;
	appointment_status: string;
	rescheduled_note: string | undefined;
	appointment_confirm_status: number | undefined;
	person_contact_number_country_code: string | null | undefined;
	person_contact_number: string | null | undefined;
	is_active: number;
	citizen_id: string | null | undefined;
	schedule_doctor_id: number | null | undefined;
	schedule_station_id: number | null | undefined;
}

export class AppointmentManagementPayload implements IAppointmentManagementPayload {
	organization_uuid: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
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
	appointment_type: number;
	station_contact_number: string;
  room_number: string | null;
  room_name: string | null;
	lead_source: number;
	appointment_source: number;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string;
	patient_registration_status: number;
	pre_order_request: PreOrderPayload;
	appointment_status: string;
	rescheduled_note: string;
	appointment_confirm_status: number | undefined;
	person_contact_number_country_code: string | null | undefined;
	person_contact_number: string | null | undefined;
	is_active: number;
	citizen_id: string | null | undefined;
	schedule_doctor_id: number | null | undefined;
	schedule_station_id: number | null | undefined;

	static mapFromFormModel(
		formData: Readonly<FormGroup<IAppointmentManagementDetailForm>["value"]>,
		registrationStatusId: number,
		appointmentStatus: string
	): IAppointmentManagementPayload {
		const payload: IAppointmentManagementPayload = new AppointmentManagementPayload();

		payload.organization_uuid = formData.organizationUuid!;
		payload.patient_id = formData.patientId!;
		payload.patient_uuid = formData.patientUuid!;
		payload.patient_name = formData.patientName!;
		payload.parent_visit_uuid = formData.parentVisitUuid!;
		payload.parent_visit_number = formData.parentVisitNumber!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.hospital_name = formData.hospitalName!;
		payload.department_uuid = formData.departmentUuid!;
		payload.department_name = formData.departmentName!;
		payload.doctor_uuid = formData.doctorUuid!;
		payload.doctor_name = formData.doctorName!;
		payload.station_uuid = formData.stationUuid!;
		payload.station_name = formData.stationName!;
		payload.appointment_type = formData.appointmentType!;
		payload.station_contact_number = formData.stationContactNo!;
    payload.room_number = formData?.room_number ?? null;
    payload.room_name = formData?.room_name ?? null;
		payload.appointment_date = formatLocalDateTime(formData.appointmentDate!, DAYJS_DATE_FORMAT);
		payload.appointment_start_time = formatTime(formData.appointmentStartTime!);
		payload.appointment_end_time = formatTime(formData.appointmentEndTime!);
		payload.appointment_note = formData.appointmentNote;
		payload.patient_registration_status = registrationStatusId;
		payload.appointment_status = appointmentStatus;
		payload.appointment_confirm_status = 0;
		payload.person_contact_number = formData.phoneNumberWithCountryCode;
		payload.person_contact_number_country_code = formData.phoneNumberCountryCode;
    payload.schedule_doctor_id = formData.doctorUuid ? formData.scheduleId : null;
		payload.schedule_station_id = formData.doctorUuid ? null : formData.scheduleId;
		payload.is_active = 1;

		return payload;
	}

	static mapFromPatientAppointmentFormModel(
		formData: Readonly<FormGroup<AppointmentManagementPatientAppointmentForm>["value"]>,
		registrationStatusId: number,
		appointmentStatus: string,
		rescheduleReason: string | undefined = undefined
	): IAppointmentManagementPayload {
		const payload: IAppointmentManagementPayload = new AppointmentManagementPayload();

		payload.organization_uuid = formData.organization_uuid!;
		payload.patient_id = formData.patient_id!;
		payload.patient_uuid = formData.patient_uuid!;
		payload.patient_name = formData.patient_name!;
		payload.parent_visit_uuid = formData.visit_uuid;
		payload.parent_visit_number = formData.visit_number;
		payload.hospital_uuid = formData.hospital_uuid!;
		payload.hospital_name = formData.hospital_name!;
		payload.department_uuid = formData.department_uuid!;
		payload.department_name = formData.department_name!;
		payload.doctor_uuid = formData.doctor_uuid!;
		payload.doctor_name = formData.doctor_name!;
		payload.station_uuid = formData.station_uuid!;
		payload.station_name = formData.station_name!;
		payload.appointment_type = formData.appointment_type!;
		payload.station_contact_number = formData.station_contact_number!;
    payload.room_number = formData?.room_number!;
		payload.appointment_date = formatLocalDateTime(formData.appointment_date!, DAYJS_DATE_FORMAT);
		payload.appointment_start_time = formatTime(formData.appointment_start_time!);
		payload.appointment_end_time = formatTime(formData.appointment_end_time!);
		payload.appointment_note = formData.appointment_note;
		payload.patient_registration_status = registrationStatusId;
		payload.appointment_status = appointmentStatus;
		payload.lead_source = formData.lead_source!;
		payload.appointment_source = formData.appointment_source!;
		payload.rescheduled_note = rescheduleReason;
		payload.citizen_id = formData.citizen_id;
		payload.schedule_doctor_id = formData.doctor_uuid ? formData.schedule_id : null;
		payload.schedule_station_id = formData.doctor_uuid ? null : formData.schedule_id;

		return payload;
	}
}
