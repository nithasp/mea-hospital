import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IEnumData } from "./IEnumData";

export interface IConsultSameVisit extends IConcurrencyRequestV2 {
	consult_transfer_admit_type: number;
	consult_transfer_admit_type_name: string;
	consultation_type: number;
	consultation_type_name: string;
	department_uuid: string;
	department_name: string;
	institution_uuid: string;
	institution_name: string;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
  primary_doctor_uuid: string | null;
  secondary_doctor_uuid: string | null;
	date: string;
	time: string;

	station_contact_number: string;
	appointment_source: number;
	appointment_source_name: string;

	lead_source: number;
	lead_source_name: string;

	priority_type: number;
	priority_type_name: string;
	primary_doctor_note: IDoctorNote;
	doctor_note: IDoctorNote;
	consult_physical_therapist: string;
	physical_therapist_reason_obj: IEnumData;
	consult_transfer_admit_type_obj: IEnumData;
	consultation_type_obj: IEnumData;
	priority_type_obj: IEnumData;
	previous_staff_details:any
}

export interface IDoctorNote extends IConcurrencyRequestV2 {
	doctor_note: string;
	module: string;
}
