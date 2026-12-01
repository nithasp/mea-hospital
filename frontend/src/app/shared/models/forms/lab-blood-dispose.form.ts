import { FormControl, Validators } from "@angular/forms";

interface ILabBloodDisposeForm {
	id: FormControl<number | null> | number | null;
	disposed_reason: FormControl<string | null> | string | null;
	disposed_date: FormControl<string | null> | string | null;
	disposed_time: FormControl<string | null> | string | null;
	disposed_note: FormControl<string | null> | string | null;
}

export class LabBloodDisposeForm implements ILabBloodDisposeForm {
	id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	disposed_reason = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	disposed_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	disposed_time = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	disposed_note = new FormControl<string | null>(null);
}

export class LabBloodDisposeFormModal implements ILabBloodDisposeForm {
	id: number;
	disposed_reason: string;
	disposed_date: string;
	disposed_time: string;
	disposed_note: string;
}
