import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import {
	ChiefComplaintViewModel,
	DiagnosisViewModel,
	DoctorNoteViewModel,
	ExaminationNoteViewModel,
	NurseNoteViewModel,
	PhysicalExaminationViewModel,
	ProgressNoteViewModel,
	SystematicReviewViewModel,
	VitalsViewModel
} from "../view/examination-note.view";
import { parseDate } from "@shared/functions";
import { formatDate, formatDateTime, formatTime, getCurrentDateTime, getCurrentLocalDateTime, getCurrentLocalTime } from '../../functions/date.functions';
import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";

interface IExaminationNoteForm {
	vitals: FormArray<FormGroup<VitalSignForm>> | string[] | null;
	nurse_note: FormArray<FormGroup<NurseNoteForm>> | string[] | null;
	chief_complaint: FormArray<FormGroup<ChiefComplaintForm>> | string[] | null;
	physical_examination: FormArray<FormGroup<PhysicalExaminationForm>> | string[] | null;
	systematic_review: FormArray<FormGroup<SystematicReviewForm>> | string[] | null;
	files: FormArray<FormGroup<BucketForm>> | BucketFormModel[] | null;
	diagnosis: FormArray<FormGroup<DiagnosisForm>>;
	doctor_note: FormArray<FormGroup<DoctorNoteForm>> | string[] | null;
	progress_note: FormArray<FormGroup<ProgressNoteForm>> | string[] | null;
  vital_sign_column_preferences: FormControl<string | null>;
}

export class ExaminationNoteForm implements IExaminationNoteForm {
	vitals = new FormArray<FormGroup<VitalSignForm>>([]);
	nurse_note = new FormArray<FormGroup<NurseNoteForm>>([]);
	chief_complaint = new FormArray<FormGroup<ChiefComplaintForm>>([]);
	physical_examination = new FormArray<FormGroup<PhysicalExaminationForm>>([]);
	systematic_review = new FormArray<FormGroup<SystematicReviewForm>>([]);
	files = new FormArray<FormGroup<BucketForm>>([]);
	diagnosis = new FormArray<FormGroup<DiagnosisForm>>([]);
	doctor_note = new FormArray<FormGroup<DoctorNoteForm>>([]);
	progress_note = new FormArray<FormGroup<ProgressNoteForm>>([]);
  vital_sign_column_preferences = new FormControl<string | null>("", {
		nonNullable: true
	});
}

export class ExaminationNoteFormModel {
	vitals: VitalSignFormModel[];
	nurse_note: NurseNoteFormModel[];
	chief_complaint: ChiefComplaintFormModel[];
	physical_examination: PhysicalExaminationFormModel[];
	systematic_review: SystematicReviewFormModel[];
	files: BucketFormModel[];
	diagnosis: IDiagnosis[];
	doctor_note: DoctorNoteFormModel[];
	progress_note: ProgressNoteFormModel[];
  vital_sign_column_preferences: string | null;

	static mapFromViewModel(viewData: ExaminationNoteViewModel): ExaminationNoteFormModel {
		const formData = new ExaminationNoteFormModel();

		formData.files = viewData.files.filter((file: IAttachmentV2) => file.type === "examination_note").map(_row => BucketFormModel.mapFromViewModel(_row));
		return formData;
	}
}

interface IVitals {
	vital_sign_id: FormControl<number | null> | number | null;
	dateTime: FormControl<string | null> | string | null;
	systolic: FormControl<number | null> | number | null;
	diastolic: FormControl<number | null> | number | null;
	map: FormControl<number | null> | number | null;
	temperature: FormControl<string | null> | string | null;
	pulseRate: FormControl<string | null> | string | null;
	respiratoryRate: FormControl<string | null> | string | null;
	o2Sat: FormControl<string | null> | string | null;
	height: FormControl<number | null> | number | null;
	weight: FormControl<number | null> | number | null;
	bmi: FormControl<number | null> | number | null;
	bsa: FormControl<number | null> | number | null;
	painScore: FormControl<number | null> | number | null;
	esiScore: FormControl<string | null> | string | null;
	waist: FormControl<string | null> | string | null;
	head: FormControl<string | null> | string | null;
	chest: FormControl<string | null> | string | null;
	fastingBloodSugar: FormControl<string | null> | string | null;
	lmp: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	created_by: FormControl<string | null> | string | null;
	updated_by_name: FormControl<string | null> | string | null;
  recorded_date: FormControl<string | null> | string | null;
  recorded_time: FormControl<string | null> | string | null;
}

export class VitalSignForm implements IVitals {
	vital_sign_id = new FormControl<number | null>(null);
	dateTime = new FormControl<string | null>(null);
	systolic = new FormControl<number | null>(null);
	diastolic = new FormControl<number | null>(null);
	map = new FormControl<number | null>(null);
	temperature = new FormControl<string | null>(null);
	pulseRate = new FormControl<string | null>(null);
	respiratoryRate = new FormControl<string | null>(null);
	o2Sat = new FormControl<string | null>(null);
	height = new FormControl<number | null>(null);
	weight = new FormControl<number | null>(null);
	bmi = new FormControl<number | null>(null);
	bsa = new FormControl<number | null>(null);
	painScore = new FormControl<number | null>(null);
	esiScore = new FormControl<string | null>(null);
	waist = new FormControl<string | null>(null);
	head = new FormControl<string | null>(null);
	chest = new FormControl<string | null>(null);
	fastingBloodSugar = new FormControl<string | null>(null);
	lmp = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	created_by = new FormControl<string | null>(null);
	updated_by_name = new FormControl<string | null>(null);
  recorded_date = new FormControl<string | null>(null);
  recorded_time = new FormControl<string | null>(null);
}

export class VitalSignFormForOPD implements IVitals {
	vital_sign_id = new FormControl<number | null>(null);
	dateTime = new FormControl<string | null>(null);
	systolic = new FormControl<number | null>(null);
	diastolic = new FormControl<number | null>(null);
	map = new FormControl<number | null>(null);
	temperature = new FormControl<string | null>(null,{
		validators: [Validators.required],
		nonNullable: true
	});
	pulseRate = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	respiratoryRate = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	o2Sat = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	height = new FormControl<number | null>(null);
	weight = new FormControl<number | null>(null);
	bmi = new FormControl<number | null>(null);
	bsa = new FormControl<number | null>(null);
	painScore = new FormControl<number | null>(null);
	esiScore = new FormControl<string | null>(null);
	waist = new FormControl<string | null>(null);
	head = new FormControl<string | null>(null);
	chest = new FormControl<string | null>(null);
	fastingBloodSugar = new FormControl<string | null>(null);
	lmp = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	created_by = new FormControl<string | null>(null);
	updated_by_name = new FormControl<string | null>(null);
  recorded_date = new FormControl<string | null>(null);
  recorded_time = new FormControl<string | null>(null);
  newAdd? = new FormControl<string | null>(null);
}

export class VitalSignFormModel implements IVitals {
	vital_sign_id: number;
	dateTime: string;
	systolic: number;
	diastolic: number;
	map: number;
	temperature: string;
	pulseRate: string;
	respiratoryRate: string;
	o2Sat: string;
	height: number;
	weight: number;
	bmi: number;
	bsa: number;
	painScore: number;
	esiScore: string;
	waist: string;
	head: string;
	chest: string;
	fastingBloodSugar: string;
	lmp: string;
	note: string;
	created_by: string;
	updated_by_name: string;
  recorded_date: string;
  recorded_time: string;

	static mapFromViewModel(viewData: VitalsViewModel): VitalSignFormModel {
		const formData = new VitalSignFormModel();

		formData.vital_sign_id = viewData.vital_sign_id;
		formData.dateTime = viewData.dateTime ?? "";
		formData.systolic = parseInt(viewData.bp_systolic);
		formData.diastolic = parseInt(viewData.bp_diastolic);
		formData.map = parseInt(viewData.map);
		formData.temperature = viewData.temp;
		formData.pulseRate = viewData.pr;
		formData.respiratoryRate = viewData.rr;
		formData.o2Sat = viewData.o2_sat;
		formData.height = parseInt(viewData.height);
		formData.weight = parseInt(viewData.weight);
		formData.bmi = +viewData.bmi;
		formData.bsa = +viewData.bsa;
		formData.painScore = parseInt(viewData.pain_score);
		formData.esiScore = viewData.esi_score;
		formData.waist = viewData.waist;
		formData.head = viewData.head;
		formData.chest = viewData.chest;
		formData.fastingBloodSugar = viewData.fasting_blood_sugar;
		formData.lmp = viewData.lmp;
		formData.note = viewData.note;
		formData.created_by = viewData.created_by ?? "";
		formData.updated_by_name = viewData.updated_by_name ?? "";
    formData.recorded_date = viewData.recorded_date ?? formatDate(getCurrentDateTime());
    formData.recorded_time = viewData.recorded_time ?? formatTime(getCurrentLocalTime());

		return formData;
	}
}

interface INurseNote {
	nurse_note_id: FormControl<number | null> | number | null;
	nurse_note: FormControl<string | null> | string | null;
}

export class NurseNoteForm implements INurseNote {
	nurse_note_id = new FormControl<number | null>(null);
	nurse_note = new FormControl<string | null>(null);
}

export class NurseNoteFormModel implements INurseNote {
	nurse_note_id: number;
	nurse_note: string;

	static mapFromViewModel(viewData: NurseNoteViewModel): NurseNoteFormModel {
		const formData = new NurseNoteFormModel();

		formData.nurse_note_id = viewData.nurse_note_id;
		formData.nurse_note = viewData.nurse_note;

		return formData;
	}
}

interface IChiefComplaint {
	chief_complaint_id: FormControl<number | null> | number | null;
	chief_complaint: FormControl<string | null> | string | null;
	present_illness: FormControl<string | null> | string | null;
}

export class ChiefComplaintForm implements IChiefComplaint {
	chief_complaint_id = new FormControl<number | null>(null);
	chief_complaint = new FormControl<string | null>(null);
	present_illness = new FormControl<string | null>(null);
}

export class ChiefComplaintFormModel implements IChiefComplaint {
	chief_complaint_id: number | null;
	chief_complaint: string | null;
	present_illness: string | null;

	static mapFromViewModel(viewData: ChiefComplaintViewModel): ChiefComplaintFormModel {
		const formData = new ChiefComplaintFormModel();

		formData.chief_complaint_id = viewData.chief_complaint_id;
		formData.chief_complaint = viewData.chief_complaint;
		formData.present_illness = viewData.present_illness;

		return formData;
	}
}

interface IBucketForm {
	id: FormControl<number | null> | number | null;
	file_path: FormControl<string | null> | string | null;
	file_name: FormControl<string | null> | string | null;
	original_file_name: FormControl<string | null> | string | null;
	thumbnail_file_name: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	thumbnail_path: FormControl<string | null> | string | null;
	parent_id: FormControl<number | null> | number | null;
	is_image_loaded: FormControl<boolean | null> | boolean | null;
	isLoading: FormControl<boolean | null> | boolean | null;
	upload_type: FormControl<"upload" | "template" | null> | "upload" | "template" | null;
	template_id: FormControl<number | null> | number | null;
}

export class BucketForm implements IBucketForm {
	id = new FormControl<number | null>(null);
	file_path = new FormControl<string | null>(null);
	file_name = new FormControl<string | null>(null);
	original_file_name = new FormControl<string | null>(null);
	thumbnail_file_name = new FormControl<string | null>(null);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	thumbnail_path = new FormControl<string | null>(null);
	parent_id = new FormControl<number | null>(null);
	is_image_loaded = new FormControl<boolean | null>(false);
	isLoading = new FormControl<boolean | null>(false);
	upload_type = new FormControl<"upload" | "template" | null>("upload");
	template_id = new FormControl<number | null>(null);
}

export class BucketFormModel implements IBucketForm {
	id: number;
	file_path: string;
	file_name: string;
	original_file_name: string;
	thumbnail_file_name: string;
	module: string;
	type: string;
	thumbnail_path: string;
	parent_id: number;
	is_image_loaded: boolean;
	isLoading: boolean;
	upload_type: "upload" | "template";
	template_id: number | null;

	static mapFromViewModel(viewData: IAttachmentV2): BucketFormModel {
		const formData = new BucketFormModel();

		formData.id = viewData.id;
		formData.file_path = viewData.file_path;
		formData.file_name = viewData.file_name;
		formData.original_file_name = viewData.original_file_name;
		formData.thumbnail_file_name = viewData.thumbnail_file_name;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.thumbnail_path = viewData.thumbnail_path;
		formData.parent_id = viewData.parent_id;
		formData.is_image_loaded = false;
		formData.isLoading = false;
		formData.upload_type = "upload";

		return formData;
	}
}

interface IPhysicalExamination {
	physical_exam_id: FormControl<number | null> | number | null;
	physical_exam: FormControl<string | null> | string | null;
}

export class PhysicalExaminationForm implements IPhysicalExamination {
	physical_exam_id = new FormControl<number | null>(null);
	physical_exam = new FormControl<string | null>(null);
}

export class PhysicalExaminationFormModel implements IPhysicalExamination {
	physical_exam_id: number;
	physical_exam: string;

	static mapFromViewModel(viewData: PhysicalExaminationViewModel): PhysicalExaminationFormModel {
		const formData = new PhysicalExaminationFormModel();

		formData.physical_exam_id = viewData.physical_exam_id;
		formData.physical_exam = viewData.physical_exam;

		return formData;
	}
}

interface ISystematicReview {
	systematic_review_id: FormControl<number | null> | number | null;
	label_id: FormControl<number | null> | number | null;
	value_id: FormControl<number | null> | number | null;
	abnormal_note: FormControl<string | null> | string | null;
}

export class SystematicReviewForm implements ISystematicReview {
	systematic_review_id = new FormControl<number | null>(null);
	label_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	value_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	abnormal_note = new FormControl<string | null>(null);
}

export class SystematicReviewFormModel implements ISystematicReview {
	systematic_review_id: number | null;
	label_id: number | null;
	value_id: number | null;
	abnormal_note: string | null;

	static mapFromViewModel(viewData: SystematicReviewViewModel): SystematicReviewFormModel {
		const formData = new SystematicReviewFormModel();

		formData.systematic_review_id = viewData.systematic_review_id;
		formData.label_id = viewData.label_id;
		formData.value_id = viewData.value_id;
		formData.abnormal_note = viewData.abnormal_note;

		return formData;
	}
}

interface IDoctorNote {
	doctor_note_id: FormControl<number | null> | number | null;
	doctor_note: FormControl<string | null> | string | null;
}

export class DoctorNoteForm implements IDoctorNote {
	doctor_note_id = new FormControl<number | null>(null);
	doctor_note = new FormControl<string | null>(null);
}

export class DoctorNoteFormModel implements IDoctorNote {
	doctor_note_id: number;
	doctor_note: string;

	static mapFromViewModel(viewData: DoctorNoteViewModel): DoctorNoteFormModel {
		const formData = new DoctorNoteFormModel();

		formData.doctor_note_id = viewData.doctor_note_id;
		formData.doctor_note = viewData.doctor_note;

		return formData;
	}
}

interface IProgressNote {
	progress_note_id: FormControl<number | null> | number | null;
	subjective: FormControl<string | null> | string | null;
	objective: FormControl<string | null> | string | null;
	assessment: FormControl<string | null> | string | null;
	plan: FormControl<string | null> | string | null;
}

export class ProgressNoteForm implements IProgressNote {
	progress_note_id = new FormControl<number | null>(null);
	subjective = new FormControl<string | null>(null);
	objective = new FormControl<string | null>(null);
	assessment = new FormControl<string | null>(null);
	plan = new FormControl<string | null>(null);
}

export class ProgressNoteFormModel implements IProgressNote {
	progress_note_id: number;
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;

	static mapFromViewModel(viewData: ProgressNoteViewModel): ProgressNoteFormModel {
		const formData = new ProgressNoteFormModel();

		formData.progress_note_id = viewData.progress_note_id;
		formData.subjective = viewData.subjective;
		formData.objective = viewData.objective;
		formData.assessment = viewData.assessment;
		formData.plan = viewData.plan;

		return formData;
	}
}

interface IDiagnosis {
	diagnosis_id: FormControl<number | null> | number | null;
	diagnosis_type_id: FormControl<number | null> | number | null;
	medical_parent_name_id?: FormControl<string | null> | string | null;
	medical_parent_name: FormControl<string | null> | string | null;
	medical_code_id: FormControl<number | null> | number | null;
	medical_code_name_id: FormControl<string | null> | string | null;
	medical_code_name: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	is_locked: FormControl<boolean | null> | boolean | null;
	is_favourite: FormControl<boolean | null> | boolean | null;
	updated_at: FormControl<string | null> | string | null;
	updated_by: FormControl<string | null> | string | null;
}

export class DiagnosisForm implements IDiagnosis {
	diagnosis_id = new FormControl<number | null>(null);
	diagnosis_type_id = new FormControl<number | null>(null, [Validators.required]);
	diagnosis_type_name = new FormControl<string | null>(null);
	medical_parent_name_id? = new FormControl<string | null>(null);
	medical_parent_name = new FormControl<string | null>(null);
	medical_code_id = new FormControl<number | null>(null);
	medical_code_name_id = new FormControl<string | null>(null);
	medical_code_name = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	is_favourite = new FormControl<boolean | null>(false);
	is_locked = new FormControl<boolean | null>(false);
	updated_at = new FormControl<string | null>(null);
	updated_by = new FormControl<string | null>(null);
}

export class DiagnosisFormModel implements IDiagnosis {
	diagnosis_id: number;
	diagnosis_type_id: number;
	medical_parent_name_id: string;
	medical_parent_name: string;
	medical_code_id: number;
	medical_code_name_id: string;
	medical_code_name: string;
	note: string;
	is_favourite: boolean;
	is_locked: boolean;
	updated_at: string;
	updated_by: string;
	static mapFromViewModel(viewData: DiagnosisViewModel): DiagnosisForm {
		const formData = new DiagnosisForm();

		formData.diagnosis_id = new FormControl<number | null>(viewData.diagnosis_id);
		formData.diagnosis_type_id = new FormControl<number | null>(viewData.diagnosis_type_id, [Validators.required]);
		formData.diagnosis_type_name = new FormControl<string | null>(viewData.diagnosis_type_name);
		formData.medical_parent_name_id = new FormControl<string | null>(viewData.medical_parent_code_id);
		formData.medical_parent_name = new FormControl<string | null>(viewData.medical_parent_code_name);
		formData.medical_code_id = new FormControl<number | null>(viewData.medical_code_id);
		formData.medical_code_name_id = new FormControl<string | null>(viewData.medical_child_code_id ?? viewData.medical_code_name_id);
		formData.medical_code_name = new FormControl<string | null>(viewData.medical_code_name);
		formData.note = new FormControl<string | null>(viewData.note);
		formData.is_favourite = new FormControl<boolean | null>(viewData.is_favourite);
		formData.is_locked = new FormControl<boolean | null>(viewData.is_locked);
		formData.updated_at = new FormControl<string | null>(viewData.updated_at || "");
		formData.updated_by = new FormControl<string | null>(viewData.updated_by_name || "");

		return formData;
	}
}
