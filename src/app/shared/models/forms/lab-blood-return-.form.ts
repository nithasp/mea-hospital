import { FormControl, Validators } from "@angular/forms";

interface ILabBloodReturnForm {
	return_date: FormControl<string | null> | string | null;
	return_note: FormControl<string | null> | string | null;
}

export class LabBloodReturnForm implements ILabBloodReturnForm {
	return_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	return_note = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class LabBloodReturnFormModal implements ILabBloodReturnForm {
	return_date: string;
	return_note: string;
}
