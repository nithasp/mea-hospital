import { FormControl, FormGroup } from "@angular/forms";

import { AdmitRequestViewModel } from "../view/admit-request.view";

interface IAdmitRequestForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class AdmitRequestForm implements IAdmitRequestForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class AdmitRequestFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: AdmitRequestViewModel): AdmitRequestFormModel {
		const formData = new AdmitRequestFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
