import { FormControl, FormGroup } from "@angular/forms";

import { IPDPharmacyViewModel } from "../view/i-pd-pharmacy.view";

interface IIPDPharmacyForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class IPDPharmacyForm implements IIPDPharmacyForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class IPDPharmacyFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: IPDPharmacyViewModel): IPDPharmacyFormModel {
		const formData = new IPDPharmacyFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
