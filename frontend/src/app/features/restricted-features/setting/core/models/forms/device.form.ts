import { FormControl, Validators } from "@angular/forms";

import { DeviceViewModel } from "../views/device.view";

interface IDeviceForm {
	code: FormControl<string | null> | string | null;
	name: FormControl<string | null> | string | null;
	amount: FormControl<number | null> | number | null;
	withdrawal_cycle: FormControl<number | null> | number | null;
}

export class DeviceForm implements IDeviceForm {
	id = new FormControl<number | null>(null, { nonNullable: true });

	code = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	name = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	withdrawal_cycle = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class DeviceFormModel implements IDeviceForm {
	id: number | null;
	code: string;
	name: string;
	amount: number;
	withdrawal_cycle: number;

	static mapFromViewModel(viewData: DeviceViewModel): DeviceFormModel {
		const formData = new DeviceFormModel();

		formData.id = viewData.id;
		formData.code = viewData.code;
		formData.name = viewData.name;
		formData.amount = viewData.amount;
		formData.withdrawal_cycle = viewData.withdrawal_cycle;

		return formData;
	}
}
