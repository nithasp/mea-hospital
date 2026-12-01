import { isEmptyObj, removeNullOrUndefinedFromObject } from "@shared/functions";
import { ExaminationNoteFormModel } from "../forms/examination-note.form";
import { concatLocalDateTime, formatDate } from "@shared/functions/date.functions";
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class ExaminationNotePayload {
	vital_signs: VitalSignPayload[];
	nurse_note: { nurse_note_id: number | null; nurse_note: string };
	chief_complaint: ChiefComplaintPayload;
	physical_exam: { physical_exam_id: number | null; physical_exam: string };
	systematic_reviews: SystematicReviewPayload[];
	files: { file_id: number }[];
	diagnoses: any[];
	doctor_note: { doctor_note_id: number | null; doctor_note: string };
	progress_note: ProgressNotePayload;
  vital_sign_column_preferences: string | null;

	static mapFromFormModel(formData: ExaminationNoteFormModel): ExaminationNotePayload {
		const payload = new ExaminationNotePayload();

		payload.vital_signs =
			formData.vitals?.map(each => {
				const recordedDateTime =
					each?.recorded_date && each?.recorded_time
						? concatLocalDateTime(each?.recorded_date, each?.recorded_time)
						: "";

				return {
					vital_sign_id: each.vital_sign_id ?? null,
					bp_systolic: each.systolic ?? null,
					bp_diastolic: each?.diastolic ?? null,
					map: each?.map ?? null,
					temp: each?.temperature ?? null,
					pr: each?.pulseRate ?? null,
					rr: each?.respiratoryRate ?? null,
					o2_sat: each?.o2Sat ?? null,
					height: each?.height ?? null,
					weight: each?.weight ?? null,
					bmi: each?.bmi ?? null,
					bsa: each?.bsa ?? null,
					pain_score: each?.painScore ?? null,
					esi_score: each.esiScore ?? null,
					waist: each.waist ?? null,
					head: each.head ?? null,
					chest: each.chest ?? null,
					fasting_blood_sugar: each.fastingBloodSugar ?? null,
					lmp: each.lmp ?? null,
					note: each?.note ?? null,
					recorded_date: recordedDateTime ? formatDate(recordedDateTime, DAYJS_DATE_FORMAT) : "",
					recorded_time: recordedDateTime ? formatDate(recordedDateTime, TIME_PAYLOAD_FORMAT) : ""
				};
			}) ?? [];
      

		payload.nurse_note = removeNullOrUndefinedFromObject({
			nurse_note_id: formData.nurse_note[0]?.nurse_note_id ?? null,
			nurse_note: formData.nurse_note[0]?.nurse_note ?? null
		});

		payload.chief_complaint = removeNullOrUndefinedFromObject({
			chief_complaint_id: formData.chief_complaint[0]?.chief_complaint_id ?? null,
			chief_complaint: formData.chief_complaint[0]?.chief_complaint ?? null,
			present_illness: formData.chief_complaint[0]?.present_illness ?? null
		});

		payload.physical_exam = removeNullOrUndefinedFromObject({
			physical_exam_id: formData.physical_examination[0]?.physical_exam_id ?? null,
			physical_exam: formData.physical_examination[0]?.physical_exam ?? null
		});

		payload.systematic_reviews = formData.systematic_review
			.filter(x => x.value_id)
			.map(res => (removeNullOrUndefinedFromObject({
				systematic_review_id: res.systematic_review_id ?? null,
				label_id: res.label_id ?? null,
				value_id: res.value_id ?? null,
				abnormal_note: res.abnormal_note ?? null
			})))
      .filter(Boolean);

      payload.files = formData.files?.filter(res => res?.id !== null)
					.map(res => ({
						file_id: res.id
					})) ?? [];
  

		payload.doctor_note = removeNullOrUndefinedFromObject({
			doctor_note_id: formData.doctor_note[0]?.doctor_note_id ?? null,
			doctor_note: formData.doctor_note[0]?.doctor_note ?? null
		});

		payload.progress_note = removeNullOrUndefinedFromObject({
			progress_note_id: formData.progress_note[0]?.progress_note_id ?? null,
			subjective: formData.progress_note[0]?.subjective ?? null,
			objective: formData.progress_note[0]?.objective ?? null,
			assessment: formData.progress_note[0]?.assessment ?? null,
			plan: formData.progress_note[0]?.plan ?? null
		});

		payload.diagnoses = formData.diagnosis.map(res => ({
			diagnosis_id: res.diagnosis_id,
			medical_code_name: res.medical_code_name,
			diagnosis_type_id: res.diagnosis_type_id,
			medical_code_name_id: res.medical_code_name_id,
			medical_code_id: res.medical_code_id,
			note: res.note,
			is_locked: res.is_locked
		}));

    payload.vital_sign_column_preferences = formData.vital_sign_column_preferences;

    for (const [key, value] of Object.entries(payload)) {
      if(isEmptyObj(value)) {
        delete payload[key as keyof ExaminationNotePayload];
      }
    } 

		return payload;
	}
}

export class VitalSignPayload {
	vital_sign_id: number | null;
	bp_systolic: number;
	bp_diastolic: number;
	map: number;
	temp: string;
	pr: string;
	rr: string;
	o2_sat: string;
	height: number;
	weight: number;
	bmi: number;
	bsa: number;
	pain_score: number;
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

export class ChiefComplaintPayload {
	chief_complaint_id: number | null;
	chief_complaint: string | null;
	present_illness: string | null;
}

export class SystematicReviewPayload {
	systematic_review_id: number | null;
	label_id: number | null;
	value_id: number | null;
	abnormal_note: string | null;
}

export class ProgressNotePayload {
	progress_note_id: number | null;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
}

export class DiagnosisPayload {
	diagnosis_id: number | null;
	medical_code_id: number | null;
	note: string | null;
	is_locked: boolean | null;
}
