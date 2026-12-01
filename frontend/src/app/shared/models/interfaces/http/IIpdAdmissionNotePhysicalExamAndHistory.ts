import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IDiagnosis } from "./IExaminationNote";
import { IWardSetupWard } from "./IWardSetupWard";

export interface IIpdAdmissionNotePhysicalExamAndHistory extends IConcurrencyRequestV2 {
	patient_name: string;
	patient_uuid: string;
	staff_uuid: string;
	age: number;
	hospital_uuid: string;
	admission_number: string;
	admission_time: string;
	admission_date: string;
	temperature: number;
	pr: number;
	rr: number;
	bp_systolic: number;
	bp_diastolic: number;
	chief_complaint: string;
	present_illness: string;
	past_history: string;
	patient_family_history: string;
	drug_allergy: string;
	pre_admission_result: string;
	recorded_by: string;
	ward: IWardSetupWard;
	room_info: any;
	diagnosis: IDiagnosis[];
}
