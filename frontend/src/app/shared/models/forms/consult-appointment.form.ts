import { FormControl, Validators } from "@angular/forms";
import { ConsultAppointmentViewModel } from "../view/consult-appointment.view";

interface IConsultAppointmentForm {
  type: FormControl<number> | number;
  consult_type: FormControl<number | null> | number | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	nurse_station_uuid: FormControl<string | null> | string | null;
	nurse_station_name: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_organization_id: FormControl<string | null> | string | null;
	date: FormControl<string | null> | string | null;
	time: FormControl<string | null> | string | null;
  priority: FormControl<number | null> | number | null;
	primary_doctor_note: FormControl<string | null> | string | null;
	station_contact_number: FormControl<string | null> | string | null;
	appointment_source: FormControl<number | null> | number | null;
	lead_source: FormControl<number | null> | number | null;
	doctor_note: FormControl<string | null> | string | null;
	consult_physical_therapist: FormControl<string | null> | string | null;
	physical_therapist_reason: FormControl<number | null> | number | null;
}

export class ConsultAppointmentForm implements IConsultAppointmentForm {
  type = new FormControl<number>(1, {
		validators: [Validators.required],
		nonNullable: true
	});
	consult_type = new FormControl<number>(1, {
		validators: [Validators.required],
		nonNullable: true
	});
	department_uuid = new FormControl<string | null>(null);
	department_name = new FormControl<string | null>(null);
	nurse_station_uuid = new FormControl<string | null>(null);
	nurse_station_name = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_organization_id = new FormControl<string | null>(null);
	date = new FormControl<string | null>(null);
	time = new FormControl<string | null>(null);
	priority = new FormControl<number | null>(null);
	primary_doctor_note = new FormControl<string | null>(null);
	station_contact_number = new FormControl<string | null>(null);
	appointment_source = new FormControl<number | null>(null);
	lead_source = new FormControl<number | null>(null);
	doctor_note = new FormControl<string | null>(null);
	consult_physical_therapist = new FormControl<string | null>(null);
	physical_therapist_reason = new FormControl<number | null>(null);
}

export class ConsultAppointmentFormModel implements IConsultAppointmentForm {

  type: number;
  consult_type: number | null;
	department_uuid: string | null;
	department_name: string | null;
	nurse_station_uuid: string | null;
	nurse_station_name: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_organization_id: string | null;
	date: string | null;
	time: string | null;
  priority: number | null;
	primary_doctor_note: string | null;
	station_contact_number: string | null;
	appointment_source: number | null;
	lead_source: number | null;
	doctor_note: string | null;
	consult_physical_therapist: string | null;
	physical_therapist_reason: number | null;

	static mapFromViewModel(viewData: ConsultAppointmentViewModel): ConsultAppointmentFormModel {
		const formData = new ConsultAppointmentFormModel();
		formData.type = viewData.type;
		formData.consult_type = viewData.consult_type;
		formData.department_uuid = viewData.department_uuid;
		formData.nurse_station_uuid = viewData.nurse_station_uuid;
		formData.nurse_station_name = viewData.nurse_station_name;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_organization_id = viewData.doctor_organization_id;
		formData.date = viewData.date;
		formData.time = viewData.time;
		formData.priority = viewData.priority;
		formData.primary_doctor_note = viewData.primary_doctor_note;
		formData.station_contact_number = viewData.station_contact_number;
		formData.appointment_source = viewData.appointment_source;
		formData.lead_source = viewData.lead_source;
		formData.doctor_note = viewData.doctor_note;
		formData.consult_physical_therapist = viewData.consult_physical_therapist;
		formData.physical_therapist_reason = viewData.physical_therapist_reason;
		return formData;
	}
}
