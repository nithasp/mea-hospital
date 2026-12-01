import { FormControl, FormGroup } from "@angular/forms";

import { OPDBillingViewModel } from "../view/opd-billing.view";

interface IOPDBillingForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class OPDBillingForm implements IOPDBillingForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class OPDBillingFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: OPDBillingViewModel): OPDBillingFormModel {
		const formData = new OPDBillingFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
