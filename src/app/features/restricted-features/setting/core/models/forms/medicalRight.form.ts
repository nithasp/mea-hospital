import { FormControl, Validators } from "@angular/forms";

import { MedicalRightViewModel } from "../views/medicalRight.view";

interface IMedicalRightForm {
	rightId: FormControl<number | null> | number | null;
	typeRightId: FormControl<number | null> | number | null;
	year: FormControl<number | null> | number | null;
	amount: FormControl<number | null> | number | null;
}

export class MedicalRightForm implements IMedicalRightForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	rightId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	typeRightId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	year = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class MedicalRightFormModel implements IMedicalRightForm {
	id: number | null;
	rightId: number;
	typeRightId: number;
	year: number;
	amount: number;

	static mapFromViewModel(viewData: MedicalRightViewModel): MedicalRightFormModel {
		const formData = new MedicalRightFormModel();
		formData.id = viewData.id;
		formData.rightId = viewData.rightId;
		formData.typeRightId = viewData.typeRightId;
		formData.year = viewData.year;
		formData.amount = viewData.amount;
		return formData;
	}
}
