import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IORPatientAppointment extends IConcurrencyRequestV2 {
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
}
