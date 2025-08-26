import { FormControl, FormGroup } from "@angular/forms";

import { ProcurementPOListViewModel } from "../view/procurement-po-list.view";

interface IProcurementPOListForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class ProcurementPOListForm implements IProcurementPOListForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class ProcurementPOListFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: ProcurementPOListViewModel): ProcurementPOListFormModel {
		const formData = new ProcurementPOListFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
