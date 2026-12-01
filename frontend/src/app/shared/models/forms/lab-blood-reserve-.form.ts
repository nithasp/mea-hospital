import { FormControl, Validators } from "@angular/forms";

interface ILabBloodReserveForm {
	patient_id: FormControl<number | null> | number | null;
	patient_name: FormControl<number | null> | number | null;
	patient_blood_group: FormControl<number | null> | number | null;
	patient_blood_rh_factor: FormControl<number | null> | number | null;
	reserved_date: FormControl<string | null> | string | null;
	transfusion_date: FormControl<string | null> | string | null;
	reserved_note: FormControl<string | null> | string | null;
}

export class LabBloodReserveForm implements ILabBloodReserveForm {
	patient_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	patient_name = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	patient_blood_group = new FormControl<number | null>(null);
	patient_blood_rh_factor = new FormControl<number | null>(null);
	reserved_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	transfusion_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	reserved_note = new FormControl<string | null>(null);
}

export class LabBloodReserveFormModal implements ILabBloodReserveForm {
	patient_id: number;
	patient_name: number;
	patient_blood_group: number;
	patient_blood_rh_factor: number;
	reserved_date: string;
	transfusion_date: string;
	reserved_note: string;
}
