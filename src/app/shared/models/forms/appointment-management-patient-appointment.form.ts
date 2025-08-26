import { FormControl, FormGroup, Validators } from "@angular/forms";

import { PatientAppointmentViewModel } from "../view/patient-appointment.view";
import { parseDate } from "@shared/functions";
import { IPreOrder } from "../interfaces/http/IPreOrder";
import { PreOrderFormModel } from "./appointment-pre-order.form";

interface IPatientAppointmentForm {
	id: FormControl<number | null> | number | null;
	organization_uuid: FormControl<string | null> | string | null;
	patient_id: FormControl<number | null> | number | null;
	patient_uuid: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	parent_visit_uuid: FormControl<string | null> | string | null;
	parent_visit_number: FormControl<number | null> | number | null;
	hospital_uuid: FormControl<string | null> | string | null;
	hospital_name: FormControl<string | null> | string | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	station_uuid: FormControl<string | null> | string | null;
	station_name: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	appointment_type: FormControl<number | null> | number | null;
	station_contact_number: FormControl<string | null> | string | null;
	room: FormControl<string | null> | string | null;
	room_name: FormControl<string | null> | string | null;
	room_number: FormControl<string | null> | string | null;
	appointment_source: FormControl<number | null> | number | null;
	lead_source: FormControl<number | null> | number | null;
	appointment_date: FormControl<string | null> | string | null;
	appointment_start_time: FormControl<string | null> | string | null;
	appointment_end_time: FormControl<string | null> | string | null;
	appointment_note: FormControl<string | null> | string | null;
	pre_order_request: FormControl<any> | null;
  citizen_id: FormControl<string | null> | string | null;
  passport_id: FormControl<string | null> | string | null;
  schedule_id: FormControl<number | null> | string | null;

  telemedShippingType: FormControl<number | null> | number | null;
  telemedShippingTypeValue: FormControl<string | null> | string | null;
  telemedShippingOutlet: FormControl<number | null> | number | null;
  telemedShippingPrimaryAddress: FormControl<string | null> | string | null;
  telemedShippingAddress: FormControl<string | null> | string | null;
  postalServiceType: FormControl<string | null> | string | null;
}

export class AppointmentManagementPatientAppointmentForm implements IPatientAppointmentForm {
	id = new FormControl<number | null>(null);
	organization_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	patient_id = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	patient_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	patient_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	parent_visit_uuid = new FormControl<string | null>(null);
	parent_visit_number = new FormControl<number | null>(null);
	hospital_uuid = new FormControl<string | null>(null, { validators: [], nonNullable: true });
	hospital_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	department_name = new FormControl<string | null>(null);
	station_uuid = new FormControl<string | null>(null);
	station_name = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	appointment_type = new FormControl<number | null>(null);
	station_contact_number = new FormControl<string | null>(null);
	room = new FormControl<string | null>(null);
	room_name = new FormControl<string | null>(null);
	room_number = new FormControl<string | null>(null);
	appointment_source = new FormControl<number | null>(null);
	lead_source = new FormControl<number | null>(null);
	appointment_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	appointment_start_time = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	appointment_end_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	appointment_note = new FormControl<string | null>(null);
	pre_order_request = new FormControl<any | null>(null);
  citizen_id = new FormControl<string | null>(null);
  passport_id = new FormControl<string | null>(null);
  schedule_id = new FormControl<number | null>(null);

  telemedShippingType = new FormControl<number | null>(null);
  telemedShippingTypeValue = new FormControl<string | null>("");
  telemedShippingOutlet = new FormControl<number | null>(null);
  telemedShippingPrimaryAddress = new FormControl<string | null>("");
  telemedShippingAddress = new FormControl<string | null>("");
  postalServiceType = new FormControl<string | null>("");
}

export class AppointmentManagementPatientAppointmentFormModel {
	id: number;
	organization_uuid: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_uuid: string;
	visit_number: number;
	parent_visit_uuid: string;
	parent_visit_number: number;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	appointment_type: number;
	station_contact_number: string;
  room: string;
  room_name: string | null;
  room_number: string | null;
	appointment_source: number;
	lead_source: number;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string;
	pre_order_request: PreOrderFormModel;
  citizen_id: string | null;
  passport_id: string | null;
  schedule_id: number | null;

  telemedShippingType: number | null;
  telemedShippingTypeValue: string | null;
  telemedShippingOutlet: number | null;
  telemedShippingPrimaryAddress:  string | null;
  telemedShippingAddress:  string | null;
  postalServiceType: string | null;

	static mapFromViewModel(viewData: PatientAppointmentViewModel): AppointmentManagementPatientAppointmentFormModel {
		const formData = new AppointmentManagementPatientAppointmentFormModel();
		formData.id = viewData.id;

		formData.organization_uuid = viewData.organization_uuid;
		formData.patient_id = viewData.patient_id;
		formData.patient_uuid = viewData.patient_uuid;
		formData.patient_name = viewData.patient_name;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.parent_visit_uuid = viewData.parent_visit_uuid;
		formData.parent_visit_number = viewData.parent_visit_number;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.hospital_name = viewData.hospital_name;
		formData.department_uuid = viewData.department_uuid;
		formData.department_name = viewData.department_name;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.station_uuid = viewData.station_uuid;
		formData.station_name = viewData.station_name;
		formData.appointment_type = viewData.appointment_type?.id ?? null;
		formData.station_contact_number = viewData.station_contact_number;
    formData.room = viewData.room!;
    formData.room_name = viewData.room_details?.title ?? viewData?.room_name ?? null;
    formData.room_number = viewData.room_details?.id_ulid ?? viewData?.room_number ?? null;
		formData.lead_source = viewData.lead_source?.id ?? null;
		formData.appointment_source = viewData.appointment_source?.id ?? null;
		formData.appointment_date = parseDate(viewData.appointment_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.appointment_start_time = viewData.appointment_start_time;
		formData.appointment_end_time = viewData.appointment_end_time;
		formData.appointment_note = viewData.appointment_note;
		formData.pre_order_request = viewData.pre_order_request
			? PreOrderFormModel.mapFromViewModel(viewData.pre_order_request)
			: new PreOrderFormModel();
    formData.citizen_id = viewData.citizen_id;
    formData.passport_id = viewData.passport_id;
    formData.schedule_id = viewData.schedule_doctor_id || viewData.schedule_station_id || null;

    formData.telemedShippingType = viewData?.telemedShippingType;
    formData.telemedShippingTypeValue = viewData?.telemedShippingTypeValue;
    formData.telemedShippingOutlet = viewData?.telemedShippingOutlet;
    formData.telemedShippingPrimaryAddress = viewData?.telemedShippingPrimaryAddress;
    formData.telemedShippingAddress = viewData?.telemedShippingAddress
    formData.postalServiceType = viewData?.telemedShippingPrimaryAddress ? 'primary_address': 'address';
		return formData;
	}
}
