import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IConsultAppointment extends IConcurrencyRequestV2 {
  type: number;
  consult_type: number;
	department_uuid: string;
	department_name: string;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	date: string;
	time: string;
  priority: number;
	primary_doctor_note: string;
	station_contact_number: string;
	appointment_source: number;
	lead_source: number;
	doctor_note: string;
	consult_physical_therapist: string;
	physical_therapist_reason: number;
}
