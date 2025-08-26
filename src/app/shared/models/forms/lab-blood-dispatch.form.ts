import { FormControl, Validators } from "@angular/forms";

interface ILabBloodDispatchForm {
	reserved_id_list: FormControl<number[] | null> | number[] | null;
	dispatched_note: FormControl<string | null> | string | null;
	dispatched_date: FormControl<string | null> | string | null;
	collector_uuid: FormControl<string | null> | string | null;
	collector_staff_id: FormControl<string | null> | string | null;
}

export class LabBloodDispatchForm implements ILabBloodDispatchForm {
	reserved_id_list = new FormControl<number[] | null>([], {
		validators: [Validators.required],
		nonNullable: true
	});
	dispatched_note = new FormControl<string | null>(null);
	dispatched_date = new FormControl<string | null>(null);
	collector_uuid = new FormControl<string | null>(null);
	collector_staff_id = new FormControl<string | null>(null);
}

export class LabBloodDispatchFormModal implements ILabBloodDispatchForm {
	reserved_id_list: number[];
	dispatched_note: string;
	dispatched_date: string;
	collector_uuid: string;
	collector_staff_id: string;
}
