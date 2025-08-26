import { FormControl, Validators } from "@angular/forms";

import { MedicalTreatmentRightViewModel } from "../views/medicalTreatmentRight.view";

interface ITreatmentRightForm {
	rightId: FormControl<number | null> | number | null;
	typeRightId: FormControl<number | null> | number | null;
	amount: FormControl<number | null> | number | null;
}

export class TreatmentRightForm implements ITreatmentRightForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	rightId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	typeRightId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class TreatmentRightFormModel implements ITreatmentRightForm {
	id: number | null;
	rightId: number;
	typeRightId: number;
	amount: number;

	static mapFromViewModel(viewData: MedicalTreatmentRightViewModel): TreatmentRightFormModel {
		const formData = new TreatmentRightFormModel();
		formData.id = viewData.id;
		formData.rightId = viewData.rightId;
		formData.typeRightId = viewData.typeRightId;
		formData.amount = viewData.amount;
		return formData;
	}
}
