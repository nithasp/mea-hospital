import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";

import { EmergencyAndAccidentCPRViewModel, EmergencyAndAccidentViewModel } from "../view/emergency-and-accident.view";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

interface IEmergencyAndAccidentCPRForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
  start_date: FormControl<string | null> | string | null;
	start_time: FormControl<string | null> | string | null;
  end_date: FormControl<string | null> | string | null;
  end_time: FormControl<string | null> | string | null;
  duration: FormControl<string | null> | string | null;
  duration_hours: FormControl<string | null> | string | null;
  duration_minutes: FormControl<string | null> | string | null;
  perform_by: FormControl<string | null> | string | null;
  chest_compression: FormControl<string | null> | string | null;
  airway_management: FormControl<string | null> | string | null;
  medication: FormControl<string | null> | string | null;
  defibrillation: FormControl<string | null> | string | null;
  cpr_score: FormControl<number | null> | number | null;
  cpr_score_value: FormControl<string | null> | string | null;
  cpr_outcome: FormControl<number | null> | number | null;
  cpr_outcome_value: FormControl<string | null> | string | null;
  note: FormControl<string | null> | string | null;
}

export class EmergencyAndAccidentCPRForm implements IEmergencyAndAccidentCPRForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
  start_date = new FormControl<string | null>(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
	start_time = new FormControl<string | null>(getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT));
  end_date = new FormControl<string | null>(null);
  end_time = new FormControl<string | null>(null);
  duration = new FormControl<string | null>(null);
  duration_hours = new FormControl<string | null>(null);
  duration_minutes = new FormControl<string | null>(null);
  perform_by = new FormControl<string | null>(null);
  chest_compression = new FormControl<string | null>(null);
  airway_management = new FormControl<string | null>(null);
  medication = new FormControl<string | null>(null);
  defibrillation = new FormControl<string | null>(null);
  cpr_score = new FormControl<number | null>(null);
  cpr_score_value = new FormControl<string | null>(null);
  cpr_outcome = new FormControl<number | null>(null);
  cpr_outcome_value = new FormControl<string | null>(null);
  note = new FormControl<string | null>(null);
}

export class EmergencyAndAccidentCPRFormModel {
	id: number | null;
	is_active: number;
  start_date: string;
	start_time: string;
  end_date: string;
  end_time: string;
  duration: string;
  duration_hours: string;
  duration_minutes: string;
  perform_by: string;
  chest_compression: string;
  airway_management: string;
  medication: string;
  defibrillation: string;
  cpr_score: number | null;
  cpr_score_value: string | null;
  cpr_outcome: number | null;
  cpr_outcome_value: string | null;
  note: string;

	static mapFromViewModel(viewData: EmergencyAndAccidentCPRViewModel): EmergencyAndAccidentCPRFormModel {
		const formData = new EmergencyAndAccidentCPRFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.start_date = parseDate(viewData.start_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.start_time = viewData.start_time;
		formData.end_date = parseDate(viewData.end_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.end_time = viewData.end_time;
		formData.duration = viewData?.duration ?? "00:00";
		formData.duration_hours = formData.duration.split(":")[0];
		formData.duration_minutes = formData.duration.split(":")[1];
		formData.perform_by = viewData.perform_by;
		formData.chest_compression = viewData.chest_compression;
		formData.airway_management = viewData.airway_management;
		formData.medication = viewData.medication;
		formData.defibrillation = viewData.defibrillation;
		formData.cpr_score = viewData?.cpr_score?.id ?? null;
		formData.cpr_outcome_value = viewData?.cpr_outcome?.name ?? null;
		formData.cpr_outcome = viewData?.cpr_outcome?.id ?? null;
		formData.cpr_outcome_value = viewData?.cpr_outcome?.name ?? null;
		formData.note = viewData.note;

		return formData;
	}
}

interface IEmergencyAndAccidentForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	patient_id: FormControl<string | null> | string | null;
	visit_id: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	start_time: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	end_time: FormControl<string | null> | string | null;
	patient_status: FormControl<string | null> | string | null;
	arrived_by: FormControl<number | null> | number | null;
	accompanied_by: FormControl<string | null> | string | null;
	priority: FormControl<number | null> | number | null;
	emergency_type: FormControl<number[] | null> | number[] | null;
	emergency_patient_status: FormControl<number | null> | number | null;
	accident: FormControl<number | null> | number | null;
	location: FormControl<string | null> | string | null;
	helmet_use: FormControl<number | null> | number | null;
	helmet_note: FormControl<string | null> | string | null;
	alcohol_consumption: FormControl<number | null> | number | null;
	alcohol_note: FormControl<string | null> | string | null;
	emergency_accident_cprs: FormArray<FormGroup<EmergencyAndAccidentCPRForm>> | EmergencyAndAccidentCPRFormModel[];
}

export class EmergencyAndAccidentForm implements IEmergencyAndAccidentForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	patient_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	visit_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	start_time = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	end_date = new FormControl<string | null>(null);
	end_time = new FormControl<string | null>(null);
	patient_status = new FormControl<string | null>(null);
	arrived_by = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	accompanied_by = new FormControl<string | null>(null);
	priority = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	emergency_type = new FormControl<number[] | null>([]);
	emergency_patient_status = new FormControl<number | null>(null);
	accident = new FormControl<number | null>(null);
	location = new FormControl<string | null>(null);
	helmet_use = new FormControl<number | null>(null);
	helmet_note = new FormControl<string | null>(null);
	alcohol_consumption = new FormControl<number | null>(null);
	alcohol_note = new FormControl<string | null>(null);
	emergency_accident_cprs = new FormArray<FormGroup<EmergencyAndAccidentCPRForm>>([]);
}

export class EmergencyAndAccidentFormModel {
	id: number | null;
	is_active: number;
	patient_id: string;
	visit_id: string;
	start_date: string;
	start_time: string;
	end_date: string | null;
	end_time: string | null;
	patient_status: string | null;
	arrived_by: number;
	accompanied_by: string | null;
	priority: number | null;
	emergency_type: number[] | null;
	emergency_patient_status: number | null;
	accident: number;
	location: string | null;
	helmet_use: number | null;
	helmet_note: string | null;
	alcohol_consumption: number | null;
	alcohol_note: string | null;
	emergency_accident_cprs: EmergencyAndAccidentCPRFormModel[];

	static mapFromViewModel(viewData: EmergencyAndAccidentViewModel): EmergencyAndAccidentFormModel {
		const formData = new EmergencyAndAccidentFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.visit_id = viewData.visit_details.id_ulid;
		formData.patient_id = viewData.patient_details.id_ulid;
		formData.start_date = parseDate(viewData.start_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.start_time = viewData.start_time;
		formData.end_date = parseDate(viewData.end_date ?? "", DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.end_time = viewData.end_time;
		formData.patient_status = viewData.patient_status;
		formData.arrived_by = viewData.arrived_by.id_int;
		formData.accompanied_by = viewData.accompanied_by;
		formData.priority = viewData?.priority?.id ?? null;
		formData.emergency_type = (viewData?.emergency_type ?? []).map(_enum => _enum.id);
		formData.emergency_patient_status = viewData?.emergency_patient_status?.id_int ?? null;
		formData.accident = viewData.accident;
		formData.location = viewData.location;
		formData.helmet_use = viewData?.helmet_use?.id ?? null;
		formData.helmet_note = viewData.helmet_note;
		formData.alcohol_consumption = viewData?.alcohol_consumption?.id ?? null;
		formData.alcohol_note = viewData.alcohol_note;
		formData.emergency_accident_cprs = (viewData?.emergency_accident_cprs ?? []).map(_cpr => EmergencyAndAccidentCPRFormModel.mapFromViewModel(_cpr));

		return formData;
	}

	static mapToForm(viewModel: EmergencyAndAccidentViewModel, fb: FormBuilder): FormGroup<EmergencyAndAccidentForm> {
		const formModel = this.mapFromViewModel(viewModel);

		const formGroup = fb.group(new EmergencyAndAccidentForm);

		formGroup.patchValue(formModel);

		formGroup.controls.emergency_accident_cprs.setValue([]);

		formModel.emergency_accident_cprs.forEach(_cpr => {
			const newFG = fb.group(new EmergencyAndAccidentCPRForm());
			newFG.patchValue(_cpr);

			formGroup.controls.emergency_accident_cprs.push(newFG);
		});

		return formGroup;
	}
}
