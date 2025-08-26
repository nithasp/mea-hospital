import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IIpdDoctorProgressNoteTemplate extends IConcurrencyRequestV2 {
	subjective: string | null;
	objective: string | null;
	plan: string | null;
	assessment: string | null;
	doctor_uuid: string;
	hospital_uuid: string;
	template_title: string;
}
