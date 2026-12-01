import { FormControl, FormGroup } from "@angular/forms";

import { IPDPharmacySupplyViewModel } from "../view/i-pd-pharmacy-supply.view";

interface IIPDPharmacySupplyForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class IPDPharmacySupplyForm implements IIPDPharmacySupplyForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class IPDPharmacySupplyFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: IPDPharmacySupplyViewModel): IPDPharmacySupplyFormModel {
		const formData = new IPDPharmacySupplyFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
