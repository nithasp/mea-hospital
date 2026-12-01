import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IAppointmentManagementBulkUpload extends IConcurrencyRequestV2  {
	upload_id: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_uuid: string | null;
	appointment_date: string | null;
	appointment_time: string | null;
	appointment_type: string | null;
	appointmen_status: string | null;
	hospital_name: string | null;
	hospital_uuid: string | null;
	organization_uuid: string | null;
	department_name: string | null;
	department_uuid: string | null;
	nurse_station_name: string | null;
	nurse_station_uuid: string | null;
	staff_id: string | null;
	staff_uuid: string | null;
	staff_name: string | null;
	appointment_note: string | null;
	errors: string | null;
}
