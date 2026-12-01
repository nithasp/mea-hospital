import { FormControl, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions";

interface IAppointmentManagementForm {
	id: FormControl<number | null> | number | null;
	organization_uuid: FormControl<string | null> | string | null;
	hospital_uuid: FormControl<string | null> | string | null;
	hospital_name: FormControl<string | null> | string | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	station_uuid: FormControl<string | null> | string | null;
	station_name: FormControl<string | null> | string | null;
	station_contact_number: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string[] | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	appointment_date: FormControl<string | null> | string | null;
	appointment_start_time: FormControl<string | null> | string | null;
	appointment_end_time: FormControl<string | null> | string | null;
}

export class AppointmentManagementForm implements IAppointmentManagementForm {
	id = new FormControl<number | null>(null);
	hospital_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	organization_uuid = new FormControl<string | null>(null);
	hospital_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null);
	department_name = new FormControl<string | null>(null);
	station_uuid = new FormControl<string | null>(null);
	station_name = new FormControl<string | null>(null);
	station_contact_number = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string[] | null>(null);
	doctor_name = new FormControl<string | null>(null);
	appointment_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	appointment_start_time = new FormControl<string | null>(null);
	appointment_end_time = new FormControl<string | null>(null);
	appointment_note = new FormControl<string | null>(null);
}

export class AppointmentManagementFormModel {
	id: number;
	organization_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	station_contact_number: string;
	doctor_uuid: string[];
	doctor_name: string;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;

	static mapFromViewModel(viewData: any): AppointmentManagementFormModel {
		const formData = new AppointmentManagementFormModel();
		formData.id = viewData.id;

		formData.organization_uuid = viewData.organization_uuid;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.hospital_name = viewData.hospital_name;
		formData.department_uuid = viewData.department_uuid;
		formData.department_name = viewData.department_name;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.station_uuid = viewData.station_uuid;
		formData.station_name = viewData?.station_name;
		formData.station_contact_number = viewData.station_contact_number;
		formData.appointment_date = parseDate(viewData.appointment_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.appointment_start_time = viewData.appointment_start_time;
		formData.appointment_end_time = viewData.appointment_end_time;
		return formData;
	}
}
