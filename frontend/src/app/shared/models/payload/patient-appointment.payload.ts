import { formatLocalDate } from "@shared/functions";
import { PatientAppointmentFormModel } from "../forms/patient-appointment.form";
import { PatientOrderFormModel } from "../forms/patient-order.form";

export class PatientAppointmentPayload {
	id?: number;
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
	pre_order_request: PreOrderPayload | any;
	patient_registration_status: number;
  citizen_id: string | null;
  passport_id: string | null;
  schedule_doctor_id: number | null;
  schedule_station_id: number | null;
  appointment_status : string | null;

	static mapFromFormModel(
		formData: PatientAppointmentFormModel,
		patient_registration_status: number
	): PatientAppointmentPayload {
		const payload = new PatientAppointmentPayload();

		if (formData.id) {
      payload.id = formData.id;
    }

		payload.organization_uuid = formData.organization_uuid;
		payload.patient_id = formData.patient_id;
		payload.patient_uuid = formData.patient_uuid;
		payload.patient_name = formData.patient_name;
		payload.parent_visit_uuid = formData.parent_visit_uuid;
		payload.parent_visit_number = formData.parent_visit_number;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.hospital_name = formData.hospital_name;
		payload.department_uuid = formData.department_uuid;
		payload.department_name = formData.department_name;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.station_uuid = formData.station_uuid;
		payload.station_name = formData.station_name;
		payload.appointment_type = formData.appointment_type;
		payload.station_contact_number = formData.station_contact_number;
    payload.room_number = formData?.room_number ?? null;
    payload.room_name = formData?.room_name ?? null;
		payload.lead_source = formData.lead_source;
		payload.appointment_source = formData.appointment_source;
		payload.appointment_date = formData.appointment_date
			? formatLocalDate(formData.appointment_date, "DD-MM-YYYY")
			: "";
		payload.appointment_start_time = formData.appointment_start_time;
		payload.appointment_end_time = formData.appointment_end_time;
		payload.appointment_note = formData.appointment_note;
		payload.patient_registration_status = patient_registration_status;
    payload.citizen_id = formData.citizen_id;
    payload.passport_id = formData.passport_id;
    payload.schedule_doctor_id = formData.schedule_doctor_id;
    payload.schedule_station_id = formData.schedule_station_id;
		return payload;
	}
}

export class PreOrderPayload {
	lab_items: Array<any>;
	radiology_items: Array<any>;
	supply_items: Array<any>;
	service_items: Array<any>;
	medication: Array<any>;
	nutrition: Array<any>;
}
