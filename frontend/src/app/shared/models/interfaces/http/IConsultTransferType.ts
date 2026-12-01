import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IEnumData } from "./IEnumData";

export interface IConsultTransferType extends IConcurrencyRequestV2 {
	consult_transfer_admit_type: number;
	consult_transfer_admit_type_name: string;
	consultation_type: number;
	consultation_type_name: string;
	institution_uuid: string;
	institution_name: string;
	department_uuid: string;
	department_name: string;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	date: string;
	time: string;

	station_contact_number: string;
	appointment_source: number;
	lead_source: number;

	priority_type: number;
	priority_type_name: string;
	primary_doctor_note: IDoctorNote;
	doctor_note: IDoctorNote;
	consult_physical_therapist: string;
	physical_therapist_reason_obj: IEnumData;
	consult_transfer_admit_type_obj: IEnumData;
	consultation_type_obj: IEnumData;
	priority_type_obj: IEnumData;
	previous_staff_details:any;
}

export interface IDoctorNote extends IConcurrencyRequestV2 {
	doctor_note: string;
	module: string;
}
