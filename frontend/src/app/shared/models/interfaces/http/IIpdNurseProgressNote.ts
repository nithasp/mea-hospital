import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IIpdNurseProgressNote extends IConcurrencyRequestV2 {
	id: number;
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	patient_uuid: string;
	hospital_uuid: string;
	admission_number: string;
	progress_note_time: string;
	progress_note_date: string;
	nurse_uuid: string;
}
