import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IIpdDoctorProgressNote extends IConcurrencyRequestV2 {
	id: number;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	patient_id: string;
	patient_uuid: string;
	doctor_id: string;
	doctor_uuid: string;
	hospital_uuid: string;
	admission_number: string;
	progress_note_time: string;
	progress_note_date: string;
}
