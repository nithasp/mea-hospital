import { FormControl, FormGroup } from "@angular/forms";

import { IPDPharmacyMedicationViewModel } from "../view/i-pd-pharmacy-medication.view";

interface IIPDPharmacyMedicationForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class IPDPharmacyMedicationForm implements IIPDPharmacyMedicationForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class IPDPharmacyMedicationFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: IPDPharmacyMedicationViewModel): IPDPharmacyMedicationFormModel {
		const formData = new IPDPharmacyMedicationFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
