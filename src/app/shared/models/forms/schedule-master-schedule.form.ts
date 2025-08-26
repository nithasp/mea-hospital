import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from "@angular/forms";
import { ScheduleMasterScheduleViewModel, SchedulePlanDetailsViewModel } from "../view/schedule-master-schedule.view";

interface IScheduleMasterScheduleForm {
  id: FormControl<number | null> | number | null;
  scheduler_name: FormControl<string | null> | string | null;
  hospital_uuid: FormControl<string | null> | string | null;
  hospital_name: FormControl<string | null> | string | null;
  department_uuid: FormControl<string | null> | string | null;
  department_name: FormControl<string | null> | string | null;
  doctor_uuid: FormControl<string | null> | string | null;
  doctor_name: FormControl<string | null> | string | null;
  station_uuid: FormControl<string | null> | string | null;
  station_name: FormControl<string | null> | string | null;
  speciality_uuid: FormControl<string | null> | string | null;
  plan_type: FormControl<number | null | undefined> | number | null | undefined;
  frequency_repeats: FormControl<boolean | null> | boolean | null;
  frequency_type: FormControl<number | null | undefined> | number | null | undefined;
  scheduler_plan_details: FormArray<FormGroup<SchedulePlanForm>> | SchedulePlanFormModel[];
  slot_duration: FormControl<number | null> | number | null;
  schedule_weeks: FormControl<number[] | null> | number[] | null;
  allowed_patients: FormControl<number | null> | number | null;
  allow_over_book: FormControl<boolean | null> | boolean | null;
  schedule_start_date: FormControl<string | null> | string | null;
  schedule_end_date: FormControl<string | null> | string | null;
  note: FormControl<string | null> | string | null;
  is_active: FormControl<number | null> | number | null;
  room_uuid: FormControl<string | null> | string | null;
}

export class ScheduleMasterScheduleForm implements IScheduleMasterScheduleForm {
  id = new FormControl<number | null>(null);
  scheduler_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  hospital_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  hospital_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  department_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  doctor_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  doctor_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  station_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  station_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  speciality_uuid = new FormControl<string | null>(null);
  plan_type = new FormControl<number | null | undefined>(null, { validators: [Validators.required], nonNullable: true });
  frequency_repeats = new FormControl<boolean | null>(false);
  frequency_type = new FormControl<number | null | undefined>(null);
  scheduler_plan_details = new FormArray<FormGroup<SchedulePlanForm>>([], { validators: [] });
  slot_duration = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
  schedule_weeks = new FormControl<number[] | null>(null);
  allowed_patients = new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(1)], nonNullable: true });
  allow_over_book = new FormControl<boolean | null>(null);
  schedule_start_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  schedule_end_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  note = new FormControl<string | null>(null);
  is_active = new FormControl<number | null>(1);
  room_uuid = new FormControl<string | null>(null);
}

export class ScheduleMasterScheduleFormModel implements IScheduleMasterScheduleForm{
  id: number | null;
  scheduler_name: string;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;
  doctor_uuid: string;
  doctor_name: string;
  station_uuid: string;
  station_name: string;
  speciality_uuid: string;
  plan_type: number | undefined;
  frequency_repeats: boolean;
  frequency_type: number | undefined;
  scheduler_plan_details: SchedulePlanFormModel[];
  slot_duration: number;
  schedule_weeks: number[];
  allowed_patients: number;
  allow_over_book: boolean;
  schedule_start_date: string;
  schedule_end_date: string;
  note: string;
  is_active: number;
  room_uuid: string | null;

  static mapFromViewModel(viewData: ScheduleMasterScheduleViewModel): ScheduleMasterScheduleFormModel {
    const formData = new ScheduleMasterScheduleFormModel();

    formData.id = viewData.id;
    formData.scheduler_name = viewData.scheduler_name;
    formData.hospital_uuid = viewData.hospital_uuid;
    formData.hospital_name = viewData.hospital_uuid;
    formData.department_uuid = viewData.department_uuid;
    formData.department_name = viewData.department_name;
    formData.doctor_uuid = viewData.doctor_uuid;
    formData.doctor_name = viewData.doctor_name;
    formData.station_uuid = viewData.station_uuid;
    formData.station_name = viewData.station_name;
    formData.speciality_uuid = viewData.speciality_uuid;
    formData.plan_type = viewData.plan_type?.id;
    formData.frequency_repeats = Boolean(viewData.frequency_repeats);
    formData.frequency_type = viewData.frequency_type?.id;
    formData.scheduler_plan_details = [] as any;
    formData.slot_duration = viewData.slot_duration;
    formData.schedule_weeks = viewData.schedule_weeks;
    formData.schedule_start_date = viewData.schedule_start_date
    formData.schedule_end_date = viewData.schedule_end_date;
    formData.allowed_patients = viewData.scheduler_plan_details?.[0]?.allowed_patients;
    formData.allow_over_book = Boolean(viewData.scheduler_plan_details?.[0]?.allow_over_book);
    formData.note = viewData.scheduler_plan_details?.[0]?.note;
    formData.room_uuid = viewData.room_uuid;

    formData.is_active = viewData.is_active;

    return formData;
  }
}

interface ISchedulePlanForm {
  service_day: FormControl<string | null> | string | null;
  service_date: FormControl<string | null> | string | null;
  is_full_day: FormControl<boolean | null> | boolean | null;
  time_request: FormArray<FormGroup<TimeRequestForm>> | TimeRequestFormModel[];
	room_uuid: FormControl<string | null> | string | null;
}

export class SchedulePlanForm implements ISchedulePlanForm {
  service_day = new FormControl<string | null>(null);
  service_date = new FormControl<string | null>(null);
  is_full_day = new FormControl<boolean | null>(false);
  time_request = new FormArray<FormGroup<TimeRequestForm>>([]);
	room_uuid = new FormControl<string | null>(null);
}

export class SchedulePlanFormModel implements ISchedulePlanForm {
  service_day: string;
  service_date: string;
  is_full_day: boolean;
  time_request: TimeRequestFormModel[];
	room_uuid: string | null;


  static mapFromViewModel(viewData: SchedulePlanDetailsViewModel): SchedulePlanFormModel {
    const formData = new SchedulePlanFormModel();

    formData.service_day = viewData.service_day;
    formData.service_date = viewData.service_date;
		formData.room_uuid = viewData.room_uuid;

    return formData;
  }
}

interface ISchedulePlanEditForm {
  service_date: FormControl<string | null> | string | null;
  start_time: FormControl<string | null> | string | null;
  end_time: FormControl<string | null> | string | null;
  slot_duration: FormControl<number | null> | number | null;
  allowed_patients: FormControl<number | null> | number | null;
  allow_over_book: FormControl<boolean | null> | boolean | null;
  note: FormControl<string | null> | string | null;
  is_full_day: FormControl<boolean | null> | boolean | null;
  room_uuid: FormControl<string | null> | string | null;
}

export class SchedulePlanEditForm implements ISchedulePlanEditForm {
  service_date = new FormControl<string | null>(null);
  start_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  end_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  slot_duration = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
  allow_over_book = new FormControl<boolean | null>(null);
  allowed_patients = new FormControl<number | null>(null);
  note = new FormControl<string | null>(null);
  is_full_day = new FormControl<boolean | null>(false);
  room_uuid = new FormControl<string | null>(null);
}

export class SchedulePlanEditFormModel implements ISchedulePlanEditForm {
  service_date: string;
  start_time: string;
  end_time: string;
  slot_duration: number | null;
  allow_over_book: boolean;
  allowed_patients: number;
  note: string;
  is_full_day: boolean;
  room_uuid: string | null;

  static mapFromViewModel(viewData: SchedulePlanDetailsViewModel): SchedulePlanEditFormModel {
    const formData = new SchedulePlanEditFormModel();

    formData.service_date = viewData.service_date;
    formData.start_time = viewData.start_time;
    formData.end_time = viewData.end_time;
    formData.slot_duration = viewData.slot_duration?.id ? viewData.slot_duration.id : null;
    formData.allowed_patients = viewData.allowed_patients;
    formData.allow_over_book = Boolean(viewData.allow_over_book);
    formData.note = viewData.note;
    formData.room_uuid = viewData.room_uuid;
		formData.is_full_day = (viewData.start_time === "00:00" && viewData.end_time === "23:59");
    return formData;
  }
}

export function startTimeNotEqualToEndTimeValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const startControl = control.get('start_time');
    const endControl = control.get('end_time');

    const start_time = startControl ? startControl.value : null;
    const end_time = endControl ? endControl.value : null;

    if (start_time !== null && end_time !== null && start_time === end_time) {
      return { 'startEndTimeEqual': true };
    }

    return null;
  };
}

interface ITimeRequestForm {
  start_time: FormControl<string | null> | string | null;
  end_time: FormControl<string | null> | string | null;
  overlapping_index: FormControl<number[] | null> | number[] | null;
}

export class TimeRequestForm implements ITimeRequestForm {
  start_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  end_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
  overlapping_index = new FormControl<number[] | null>([]);
}

export class TimeRequestFormModel implements ITimeRequestForm{
  start_time: string;
  end_time: string;
  overlapping_index: number[] | null;

  static mapFromViewModel(viewData: SchedulePlanDetailsViewModel): TimeRequestFormModel {
    const formData = new TimeRequestFormModel();

    formData.start_time = viewData.start_time;
    formData.end_time = viewData.end_time;
    formData.overlapping_index = [];

    return formData;
  }
}
