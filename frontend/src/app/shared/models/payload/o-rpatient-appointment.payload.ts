import { ORPatientAppointmentFormModel } from "../forms/o-rpatient-appointment.form";

export class ORPatientAppointmentPayload {
	id?: number;
	is_active: number;
  appointment_type: string;
  appointment_source: number;
  department_uuid: string;
	department_name: string;
  nurse_station_uuid: string;
	nurse_station_name: string;
  doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
  specialty_uuid: string;
  specialty_name: string;
  date: string;
  time: string;
  station_contact_number: string;
  lead_source: number;
  appointment_note: string;

	static mapFromFormModel(formData: ORPatientAppointmentFormModel): ORPatientAppointmentPayload {
		const payload = new ORPatientAppointmentPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
