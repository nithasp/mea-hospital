import { FormGroup } from "@angular/forms";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { formatLocalDateTime, formatTime, parsePhoneNumber } from "@shared/functions";
import { PhoneNumber } from "libphonenumber-js/types";
import { IAppointmentManagementDetailForm } from "../forms/appointment-management-detail.form";

export interface IAppointmentManagementTempPatientPayload {
	person_detail_uuid: string | undefined;
	person_title: number;
	first_name: string;
	middle_name: string | null | undefined;
	last_name: string;
	gender: number | null;
	contact_number: string;
	contact_number_country_code: string;
	department_uuid: string;
	appointment_request: IAppointmentRequest;
  room_number: string;
}

interface IAppointmentRequest {
	organization_uuid: string;
	patient_id: number | undefined;
	patient_uuid: string | undefined;
	patient_name: string | undefined;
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
	station_contact_number: string | null;
  room_number: string;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string | null | undefined;
	appointment_status: string | undefined;
	is_active: number | undefined;
	appointment_source: number | undefined;
	lead_source: number | undefined;
	rescheduled_note: string | null | undefined;
	schedule_doctor_id: number | null | undefined;
	schedule_station_id: number | null | undefined;
}

export class AppointmentManagementTempPatientPayload implements IAppointmentManagementTempPatientPayload {
	person_detail_uuid: string;
	person_title: number;
	first_name: string;
	middle_name: string;
	last_name: string;
	gender: number;
	contact_number: string;
	contact_number_country_code: string;
	department_uuid: string;
	appointment_request: IAppointmentRequest;
  room_number: string;

	static mapFromFormModel(
		formData: Readonly<FormGroup<IAppointmentManagementDetailForm>["value"]>,
		appointmentStatus: string,
		personDetailUuid?: string,
		rescheduleReason: string | undefined = undefined,
		leadSource: number | undefined = undefined
	): IAppointmentManagementTempPatientPayload {
		const payload: IAppointmentManagementTempPatientPayload = new AppointmentManagementTempPatientPayload();
		const phoneNumber = parsePhoneNumber(formData.phoneNumberWithCountryCode as string) as PhoneNumber;

		payload.person_detail_uuid = personDetailUuid;
		payload.person_title = formData.titleId!;
		payload.first_name = formData.firstName!;
		payload.middle_name = formData.middleName;
		payload.last_name = formData.lastName!;
		payload.gender = null;
		payload.contact_number = phoneNumber.nationalNumber;
		payload.contact_number_country_code = formData.phoneNumberCountryCode!;
    payload.room_number = formData.room!;
		// TODO: Remove after api fixed
		payload.department_uuid = personDetailUuid ? formData.departmentUuid! : formData.organizationUuid!;
		//
		payload.appointment_request = {
			organization_uuid: formData.organizationUuid!,
			patient_id: personDetailUuid ? formData.patientId! : undefined,
			patient_uuid: personDetailUuid ? formData.patientUuid! : undefined,
			patient_name: personDetailUuid ? formData.patientName! : undefined,
			parent_visit_uuid: formData.parentVisitUuid!,
			parent_visit_number: formData.parentVisitNumber!,
			hospital_uuid: formData.hospitalUuid!,
			hospital_name: formData.hospitalName!,
			department_uuid: formData.departmentUuid!,
			department_name: formData.departmentName!,
			doctor_uuid: formData.doctorUuid!,
			doctor_name: formData.doctorName!,
			station_uuid: formData.stationUuid!,
			station_name: formData.stationName!,
			appointment_type: formData.appointmentType!,
			station_contact_number: formData.stationContactNo!,
      room_number: formData?.room_number!,
			appointment_date: formatLocalDateTime(formData.appointmentDate!, DAYJS_DATE_FORMAT),
			appointment_start_time: formatTime(formData.appointmentStartTime!),
			appointment_end_time: formatTime(formData.appointmentEndTime!),
			appointment_note: formData.appointmentNote,
			appointment_status: personDetailUuid ? appointmentStatus : undefined,
			is_active: personDetailUuid ? undefined : 1,
			appointment_source: personDetailUuid ? undefined : formData.appointmentSource ?? undefined,
			lead_source: leadSource,
			rescheduled_note: rescheduleReason,
			schedule_doctor_id: formData.doctorUuid ? formData.scheduleId ?? null : null,
			schedule_station_id: formData.doctorUuid ? null : formData.scheduleId ?? null
		};

		return payload;
	}
}
