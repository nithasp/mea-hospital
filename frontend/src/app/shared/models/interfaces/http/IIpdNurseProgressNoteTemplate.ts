import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IIpdNurseProgressNoteTemplate extends IConcurrencyRequestV2 {
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	nurse_uuid: string;
	hospital_uuid: string;
	template_title: string;
}
