import { formatLocalDate } from "@shared/functions/date.functions";

import { AddDeivceModalFormModel } from "../forms/add-deivce-modal.form";

export class AddDeviceModalPayload {
	receipt_date: string | Date;
	device_id: number;
	device_name: string;
	device_code: string;
	device_amount: number;
	period_use: number;
	expense_account: number;

	static mapFromFormModel(formData: AddDeivceModalFormModel): AddDeviceModalPayload {
		const payload = new AddDeviceModalPayload();
		payload.receipt_date = formData.receipt_date ? formatLocalDate(formData.receipt_date as string) : "";
		payload.device_id = formData.device_id;
		payload.device_name = formData.device_name;
		payload.device_code = formData.device_code;
		payload.device_amount = formData.device_amount;
		payload.period_use = formData.period_use;
		payload.expense_account = formData.expense_account;
		return payload;
	}
}

export class CheckDevicePayload {
	receipt_date: string | Date;
	device_id: number;
	expense_account: number;

	static mapFromFormModel(formData: AddDeivceModalFormModel): CheckDevicePayload {
		const payload = new CheckDevicePayload();
		payload.receipt_date = formData.receipt_date ? formatLocalDate(formData.receipt_date as string) : "";
		payload.device_id = formData.device_id;
		payload.expense_account = formData.expense_account;
		return payload;
	}
}
