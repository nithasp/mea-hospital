import { concatDateTime, formatLocalDate, formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";
import {
	IChiefComplaint,
	IDiagnosis,
	IDoctorNote,
	IExaminationNote,
	INurseNote,
	IPhysicalExamination,
	IProgressNote,
	ISystematicReview,
	IVitals
} from "../interfaces/http/IExaminationNote";
import { DATETIME_DISPLAY_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class ExaminationNoteViewModel extends ConcurrencyRequestV2 {
	vitals: VitalsViewModel[];
	nurse_note: NurseNoteViewModel[];
	chief_complaint: ChiefComplaintViewModel[];
	physical_examination: PhysicalExaminationViewModel[];
	systematic_review: SystematicReviewViewModel[];
	files: IBucketAttachment[];
	diagnosis: DiagnosisViewModel[];
	doctor_note: DoctorNoteViewModel[];
	progress_note: ProgressNoteViewModel[];
  vital_sign_column_preferences: string;


	static mapFromHttpModel(httpData: IExaminationNote): ExaminationNoteViewModel {
		const viewData = new ExaminationNoteViewModel();

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.vitals = httpData?.vital_signs?.map(each => VitalsViewModel.mapFromHttpModel(each)) ?? [];

		viewData.nurse_note = httpData?.nurse_notes?.map(each => NurseNoteViewModel.mapFromHttpModel(each)) ?? [];

		viewData.chief_complaint =
			httpData?.chief_complaints?.map(each => ChiefComplaintViewModel.mapFromHttpModel(each)) ?? [];

		viewData.physical_examination =
			httpData?.physical_exams?.map(each => PhysicalExaminationViewModel.mapFromHttpModel(each)) ?? [];

		viewData.systematic_review =
			httpData?.systematic_reviews?.map(each => SystematicReviewViewModel.mapFromHttpModel(each)) ?? [];

		viewData.files = httpData.files ?? [];

		viewData.diagnosis = httpData?.diagnoses?.map(each => DiagnosisViewModel.mapFromHttpModel(each)) ?? [];

		viewData.doctor_note = httpData?.doctor_notes?.map(each => DoctorNoteViewModel.mapFromHttpModel(each)) ?? [];

		viewData.progress_note = httpData?.progress_notes?.map(each => ProgressNoteViewModel.mapFromHttpModel(each)) ?? [];

    viewData.vital_sign_column_preferences = httpData?.vital_sign_column_preferences;

		return viewData;
	}
}

export class VitalsViewModel extends ConcurrencyRequestV2 {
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

	static mapFromHttpModel(httpData: IVitals): VitalsViewModel {
		const viewData = new VitalsViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.vital_sign_id = httpData.vital_sign_id;
		viewData.dateTime = httpData?.dateTime ? formatLocalDateTime(httpData?.dateTime, "DD-MM-YYYY, hh:mm a") : "";
		viewData.bp_systolic = httpData.bp_systolic;
		viewData.bp_diastolic = httpData.bp_diastolic;
		viewData.map = httpData.map;
		viewData.temp = httpData.temp;
		viewData.pr = httpData.pr;
		viewData.rr = httpData.rr;
		viewData.o2_sat = httpData.o2_sat;
		viewData.height = httpData.height;
		viewData.weight = httpData.weight;
		viewData.bmi = httpData.bmi;
		viewData.bsa = httpData.bsa;
		viewData.pain_score = httpData.pain_score;
		viewData.esi_score = httpData.esi_score;
		viewData.pain_score = httpData.pain_score;
		viewData.waist = httpData.waist;
		viewData.head = httpData.head;
		viewData.chest = httpData.chest;
		viewData.fasting_blood_sugar = httpData.fasting_blood_sugar;
		viewData.lmp = httpData.lmp;
		viewData.note = httpData.note;
    const recordedDateTime =
			httpData?.recorded_date && httpData?.recorded_time
				? concatDateTime(httpData?.recorded_date, httpData?.recorded_time)
				: "";
		viewData.recorded_date = recordedDateTime ? formatLocalDate(recordedDateTime) : "";
		viewData.recorded_time = recordedDateTime ? formatLocalDate(recordedDateTime, TIME_PAYLOAD_FORMAT) : "";

		return viewData;
	}

	static partialMapFromHttpModel(httpData: Partial<IVitals>): Partial<VitalsViewModel> {
		const viewData = new VitalsViewModel();

    const recordedDateTime =
			httpData?.recorded_date && httpData?.recorded_time
				? concatDateTime(httpData?.recorded_date, httpData?.recorded_time)
				: "";
		viewData.recorded_date = recordedDateTime ? formatLocalDate(recordedDateTime) : "";
		viewData.recorded_time = recordedDateTime ? formatLocalDate(recordedDateTime, TIME_PAYLOAD_FORMAT) : "";

		if(httpData?.bp_systolic) viewData.bp_systolic = httpData.bp_systolic;
		if(httpData?.bp_diastolic) viewData.bp_diastolic = httpData.bp_diastolic;
		if(httpData?.map) viewData.map = httpData.map;
		if(httpData?.temp) viewData.temp = httpData.temp;
		if(httpData?.pr) viewData.pr = httpData.pr;
		if(httpData?.rr) viewData.rr = httpData.rr;
		if(httpData?.o2_sat) viewData.o2_sat = httpData.o2_sat;
    if(httpData?.weight) viewData.weight = httpData.weight;

		return viewData;
	}
}

export class NurseNoteViewModel extends ConcurrencyRequestV2 {
	nurse_note_id: number;
	nurse_note: string;

	static mapFromHttpModel(httpData: INurseNote): NurseNoteViewModel {
		const viewData = new NurseNoteViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.nurse_note_id = httpData.nurse_note_id;
		viewData.nurse_note = httpData.nurse_note;

		return viewData;
	}
}

export class ChiefComplaintViewModel extends ConcurrencyRequestV2 {
	chief_complaint_id: number;
	chief_complaint: string;
	present_illness: string;

	static mapFromHttpModel(httpData: IChiefComplaint): ChiefComplaintViewModel {
		const viewData = new ChiefComplaintViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.chief_complaint_id = httpData.chief_complaint_id;
		viewData.chief_complaint = httpData.chief_complaint;
		viewData.present_illness = httpData.present_illness;

		return viewData;
	}
}

export class PhysicalExaminationViewModel extends ConcurrencyRequestV2 {
	physical_exam_id: number;
	physical_exam: string;

	static mapFromHttpModel(httpData: IPhysicalExamination): PhysicalExaminationViewModel {
		const viewData = new PhysicalExaminationViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.physical_exam_id = httpData.physical_exam_id;
		viewData.physical_exam = httpData.physical_exam;

		return viewData;
	}
}

export class SystematicReviewViewModel extends ConcurrencyRequestV2 {
	systematic_review_id: number;
	label_id: number;
	value_id: number;
	abnormal_note: string;

	static mapFromHttpModel(httpData: ISystematicReview): SystematicReviewViewModel {
		const viewData = new SystematicReviewViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.systematic_review_id = httpData.systematic_review_id;
		viewData.label_id = httpData.label_id;
		viewData.value_id = httpData.value_id;
		viewData.abnormal_note = httpData.abnormal_note;

		return viewData;
	}
}

export class DiagnosisViewModel extends ConcurrencyRequestV2 {
	diagnosis_id: number;
	medical_parent_code_name: string;
  medical_child_code_id: string;
	medical_code_id: number;
	medical_code_name: string;
	medical_code_name_id: string;
	medical_parent_code_id: string;
	diagnosis_type_id: number;
	diagnosis_type_name: string;
	note: string;
	is_locked: boolean;
	is_favourite: boolean;

	static mapFromHttpModel(httpData: IDiagnosis): DiagnosisViewModel {
		const viewData = new DiagnosisViewModel();

		viewData.diagnosis_id = httpData.diagnosis_id;
		viewData.medical_parent_code_name = httpData.medical_parent_code_name;
		viewData.medical_code_id = httpData.medical_code_id;
		viewData.medical_child_code_id = httpData.medical_child_code_id;
		viewData.medical_code_name = httpData.medical_code_name;
		viewData.medical_code_name_id = httpData.medical_code_name_id;
		viewData.medical_parent_code_id = httpData.medical_parent_code_id;
		viewData.diagnosis_type_id = httpData.diagnosis_type_id;
		viewData.diagnosis_type_name = httpData.diagnosis_type_name;
		viewData.note = httpData.note;
		viewData.is_locked = httpData.is_locked;
		viewData.is_favourite = httpData.is_favourite ? httpData.is_favourite : httpData.favorite?.is_favourite as boolean;

		return viewData;
	}
}

export class DoctorNoteViewModel extends ConcurrencyRequestV2 {
	doctor_note_id: number;
	doctor_note: string;

	static mapFromHttpModel(httpData: IDoctorNote): DoctorNoteViewModel {
		const viewData = new DoctorNoteViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.doctor_note_id = httpData.doctor_note_id;
		viewData.doctor_note = httpData.doctor_note;

		return viewData;
	}
}

export class ProgressNoteViewModel extends ConcurrencyRequestV2 {
	progress_note_id: number;
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;

	static mapFromHttpModel(httpData: IProgressNote): ProgressNoteViewModel {
		const viewData = new ProgressNoteViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? "";
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by ?? "";
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.progress_note_id = httpData.progress_note_id;
		viewData.subjective = httpData.subjective;
		viewData.objective = httpData.objective;
		viewData.assessment = httpData.assessment;
		viewData.plan = httpData.plan;

		return viewData;
	}
}
