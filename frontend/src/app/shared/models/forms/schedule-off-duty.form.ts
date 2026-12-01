import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";


interface IScheduleOffDutyForm {
  id: FormControl<number | null> | number | null;
  hospital_uuid: FormControl<string | null> | string | null;
  department_uuid: FormControl<string | null> | string | null;
  doctor_uuid: FormControl<string | null> | string | null;
  doctor_name: FormControl<string | null> | string | null;
  station_uuid: FormControl<string | null> | string | null;
  station_name: FormControl<string | null> | string | null;
  is_active: FormControl<number | null> | number | null;
  duty_type: FormControl<number | null> | number | null;
  schedule_start_date: FormControl<string | null> | string | null;
  schedule_end_date: FormControl<string | null> | string | null;
  duty_start_time: FormControl<string | null> | string | null;
  duty_end_time: FormControl<string | null> | string | null;
  off_duty_note: FormControl<string | null> | string | null;
  full_day_off: FormControl<number | null> | number | null;
}

export class OffDutyForm implements IScheduleOffDutyForm {
  id = new FormControl<number | null>(null);
  hospital_uuid = new FormControl<string | null>(null);
  department_uuid = new FormControl<string | null>(null);
  doctor_uuid = new FormControl<string | null>(null);
  doctor_name = new FormControl<string | null>(null);
  station_uuid = new FormControl<string | null>(null);
  station_name = new FormControl<string | null>(null);
  is_active = new FormControl<number | null>(null);
  duty_type = new FormControl<number | null>(null);
  schedule_start_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true});
  schedule_end_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true});
  duty_start_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true});
  duty_end_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true});
  off_duty_note = new FormControl<string | null>(null, {
    validators: [Validators.required],
    nonNullable: true
  });
  full_day_off = new FormControl<number | null>(0);
}

export class OffDutyFormModel {
  id: number;
  hospital_uuid: string;
  department_uuid: string;
  doctor_uuid: string;
  doctor_name: string;
  station_uuid: string;
  station_name: string;
  is_active: number;
  duty_type: number;
  schedule_start_date: string;
  schedule_end_date: string;
  duty_start_time: string;
  duty_end_time: string;
  off_duty_note: string;
  full_day_off: number;

//   static mapFromViewModel(viewData: any): OffDutyFormModel {
//     const formData = new OffDutyFormModel();

//     formData.schedule_start_date = viewData
//     formData.schedule_end_date = viewData;
//     formData.duty_start_time = viewData
//     formData.duty_end_time = viewData;

//     formData.full_day_off = viewData;

//     return formData;
//   }
}
