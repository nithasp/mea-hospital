import { FormControl, Validators } from "@angular/forms";

import { HospitalTypeViewModel } from "../views/hospitalType.view";

interface IHospitalTypeForm {
	name: FormControl<string> | string;
}

export class HospitalTypeForm implements IHospitalTypeForm {
	id = new FormControl<number | null>(null, { nonNullable: true });
	name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class HospitalTypeFormModel implements IHospitalTypeForm {
	id: number | null;
	name: string;

	static mapFromViewModel(viewData: HospitalTypeViewModel): HospitalTypeFormModel {
		const formData = new HospitalTypeFormModel();

		formData.id = viewData.id;
		formData.name = viewData.name;

		return formData;
	}
}
