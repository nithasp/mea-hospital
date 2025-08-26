import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IBucketAttachment } from "./IBucketAttachment";

export interface IExaminationNote extends IConcurrencyRequestV2 {
	vital_signs: IVitals[];
	nurse_notes: INurseNote[];
	chief_complaints: IChiefComplaint[];
	physical_exams: IPhysicalExamination[];
	systematic_reviews: ISystematicReview[];
	files: IBucketAttachment[];
	diagnoses: IDiagnosis[];
	doctor_notes: IDoctorNote[];
	progress_notes: IProgressNote[];
  vital_sign_column_preferences: string;
}

export interface IVitals extends IConcurrencyRequestV2 {
	vital_sign_id: number;
	dateTime: string;
	bp_systolic: string;
	bp_diastolic: string;
	map: string;
	temp: string;
	pr: string;
	rr: string;
	o2_sat: string;
	height: string;
	weight: string;
	bmi: string;
	bsa: string;
	pain_score: string;
	esi_score: string;
	waist: string;
	head: string;
	chest: string;
	fasting_blood_sugar: string;
	lmp: string;
	note: string;
	recorded_date: string;
	recorded_time: string;
}

export interface INurseNote extends IConcurrencyRequestV2 {
	nurse_note_id: number;
	nurse_note: string;
}

export interface IChiefComplaint extends IConcurrencyRequestV2 {
	chief_complaint_id: number;
	chief_complaint: string;
	present_illness: string;
}

export interface IPhysicalExamination extends IConcurrencyRequestV2 {
	physical_exam_id: number;
	physical_exam: string;
}

export interface ISystematicReview extends IConcurrencyRequestV2 {
	systematic_review_id: number;
	label_id: number;
	value_id: number;
	abnormal_note: string;
}

export interface IFavourite extends IConcurrencyRequestV2 {
	is_favourite: boolean;
}

export interface IDiagnosis extends IConcurrencyRequestV2 {
	diagnosis_id: number;
	medical_parent_code_id: string;
	medical_parent_code_name: string;
	medical_code_id: number;
  medical_child_code_id: string;
	medical_code_name: string;
	medical_code_name_id: string;
	diagnosis_type_id: number;
	diagnosis_type_name: string;
	note: string;
	is_locked: boolean;
	is_favourite: boolean;
	favorite: IFavourite | undefined | null;
}

export interface IDoctorNote extends IConcurrencyRequestV2 {
	doctor_note_id: number;
	doctor_note: string;
}

export interface IProgressNote extends IConcurrencyRequestV2 {
	progress_note_id: number;
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;
}
