import { FormControl, FormGroup } from "@angular/forms";

import { OrAppointmentViewModel } from "../view/or-appointment.view";

interface IOrAppointmentForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class OrAppointmentForm implements IOrAppointmentForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class OrAppointmentFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: OrAppointmentViewModel): OrAppointmentFormModel {
		const formData = new OrAppointmentFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
