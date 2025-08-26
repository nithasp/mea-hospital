import { FormControl, Validators } from "@angular/forms";

interface IAddDeviceModalForm {
	receipt_date: FormControl<string | Date | null> | string | Date | null;
	device_id: FormControl<number | null> | number | null;
	device_name: FormControl<string | null> | string | null;
	device_code: FormControl<string | null> | string | null;
	device_amount: FormControl<number | null> | number | null;
	period_use: FormControl<number | null> | number | null;
	expense_account: FormControl<number | null> | number | null;
}

export class AddDeivceModalForm implements IAddDeviceModalForm {
	receipt_date = new FormControl<string | Date | null>(null, {
		validators: [Validators.required]
	});
	device_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});

	device_name = new FormControl<string | null>(null);
	device_code = new FormControl<string | null>(null);

	device_amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	period_use = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	expense_account = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
}

export class AddDeivceModalFormModel implements IAddDeviceModalForm {
	receipt_date: string | Date;
	device_id: number;
	device_name: string;
	device_code: string;
	device_amount: number;
	period_use: number;
	expense_account: number;
	static mapFromViewModel(viewData: any): AddDeivceModalFormModel {
		const formData = new AddDeivceModalFormModel();
		formData.receipt_date = viewData.receipt_date;
		formData.expense_account = viewData.expense_account;
		if (viewData.device) {
			formData.device_id = viewData.device.id;
			formData.device_name = viewData.device.device_name;
			formData.device_code = viewData.device.device_code;
			formData.device_amount = viewData.device.device_amount;
			formData.period_use = viewData.device.withdrawal_cycle;
		} else {
			formData.device_id = viewData.device_id;
			formData.device_name = viewData.device_name;
			formData.device_code = viewData.device_code;
			formData.device_amount = viewData.device_amount;
			formData.period_use = viewData.period_use;
		}
		return formData;
	}
}
