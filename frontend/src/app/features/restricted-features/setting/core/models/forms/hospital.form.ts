import { FormControl, Validators } from "@angular/forms";

import { HospitalViewModel } from "../views/hospital.view";

interface IHospitalForm {
	type: FormControl<number | null> | number | null;
	code: FormControl<string> | string;
	name: FormControl<string> | string;
	address: FormControl<string> | string;
	bedCount: FormControl<number | null> | number | null;
}

export class HospitalForm implements IHospitalForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	code = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	address = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	bedCount = new FormControl<number | null>(null);
}

export class HospitalFormModel implements IHospitalForm {
	id: number | null;
	type: number;
	code: string;
	name: string;
	address: string;
	bedCount: number;

	static mapFromViewModel(viewData: HospitalViewModel): HospitalFormModel {
		const formData = new HospitalFormModel();
		formData.id = viewData.id;
		formData.type = viewData.typeId;
		formData.code = viewData.code;
		formData.name = viewData.title;
		formData.address = viewData.address;
		formData.bedCount = viewData.bedCount;
		return formData;
	}
}
