import { FormControl, FormGroup } from "@angular/forms";

import { ORPatientAppointmentViewModel } from "../view/o-rpatient-appointment.view";

interface IORPatientAppointmentForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
  appointment_type: FormControl<string | null> | string | null;
  appointment_source: FormControl<number | null> | number | null;
  department_uuid: FormControl<string | null> | string | null;
  department_name: FormControl<string | null> | string | null;
  nurse_station_uuid: FormControl<string | null> | string | null;
  nurse_station_name: FormControl<string | null> | string | null;
  doctor_uuid: FormControl<string | null> | string | null;
  doctor_name: FormControl<string | null> | string | null;
  doctor_organization_id: FormControl<string | null> | string | null;
  specialty_uuid: FormControl<string | null> | string | null;
  specialty_name: FormControl<string | null> | string | null;
  date: FormControl<string | null> | string | null;
  time: FormControl<string | null> | string | null;
  station_contact_number: FormControl<string | null> | string | null;
  lead_source: FormControl<number | null> | number | null;
  appointment_note: FormControl<string | null> | string | null;
}

export class ORPatientAppointmentForm implements IORPatientAppointmentForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
  appointment_type = new FormControl<string | null>(null);
  appointment_source = new FormControl<number | null>(null);
  department_uuid = new FormControl<string | null>(null);
  department_name = new FormControl<string | null>(null);
  nurse_station_uuid = new FormControl<string | null>(null);
  nurse_station_name = new FormControl<string | null>(null);
  doctor_uuid = new FormControl<string | null>(null);
  doctor_name = new FormControl<string | null>(null);
  doctor_organization_id = new FormControl<string | null>(null);
  specialty_uuid = new FormControl<string | null>(null);
  specialty_name = new FormControl<string | null>(null);
  date = new FormControl<string | null>(null);
  time = new FormControl<string | null>(null);
  station_contact_number = new FormControl<string | null>(null);
  lead_source = new FormControl<number | null>(null);
  appointment_note = new FormControl<string | null>(null);
}

export class ORPatientAppointmentFormModel {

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

	static mapFromViewModel(viewData: ORPatientAppointmentViewModel): ORPatientAppointmentFormModel {
		const formData = new ORPatientAppointmentFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
    formData.appointment_type = viewData.appointment_type;
    formData.appointment_source = viewData.appointment_source;
    formData.department_uuid = viewData.department_uuid;
    formData.department_name = viewData.department_name;
    formData.nurse_station_uuid = viewData.nurse_station_uuid;
    formData.nurse_station_name = viewData.nurse_station_name;
    formData.doctor_uuid = viewData.doctor_uuid;
    formData.doctor_name = viewData.doctor_name;
    formData.doctor_organization_id = viewData.doctor_organization_id;
    formData.specialty_uuid = viewData.specialty_uuid;
    formData.specialty_name = viewData.specialty_name;
    formData.date = viewData.date;
    formData.time = viewData.time;
    formData.station_contact_number = viewData.station_contact_number;
    formData.lead_source = viewData.lead_source;
    formData.appointment_note = viewData.appointment_note;

		return formData;
	}
}
