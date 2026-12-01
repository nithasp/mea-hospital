import { FormControl, Validators } from "@angular/forms";

import { ProgressStatus } from "../computed-classes/progress-status";
import { PatientOrderNoteViewModel } from "../view/patient-order-note.view";

interface IPatientOrderNoteForm {
	visit_uuid: FormControl<string | null> | string | null;
	order_module: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class PatientOrderNoteForm implements IPatientOrderNoteForm {
	visit_uuid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.maxLength(20)],
		nonNullable: false
	});
	order_module = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(null);
}

export class PatientOrderNoteFormModel extends ProgressStatus implements IPatientOrderNoteForm {
	visit_uuid: string;
	note: string | null;
	order_module: string;
	is_active: number;

	static mapFromViewModel(viewData: PatientOrderNoteViewModel): PatientOrderNoteFormModel {
		const formData = new PatientOrderNoteFormModel();
		formData.visit_uuid = viewData.visit_uuid;
		formData.note = viewData.note;
		formData.order_module = viewData.order_module;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
