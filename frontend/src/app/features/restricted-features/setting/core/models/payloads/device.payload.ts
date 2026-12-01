import { DeviceFormModel } from "../forms/device.form";

export class AddDevicePayload {
	code: string;
	name: string;
	amount: number;
	withdrawal_cycle: number;

	static mapFromFormModel(formData: DeviceFormModel): AddDevicePayload {
		const payload = new AddDevicePayload();
		payload.code = formData.code;
		payload.name = formData.name;
		payload.amount = formData.amount;
		payload.withdrawal_cycle = formData.withdrawal_cycle;
		return payload;
	}
}

export class UpdateDevicePayload {
	id: number;
	code: string;
	name: string;
	amount: number;
	withdrawal_cycle: number;

	static mapFromFormModel(formData: DeviceFormModel): UpdateDevicePayload {
		const payload = new UpdateDevicePayload();
		payload.id = formData.id || 0;
		payload.code = formData.code;
		payload.name = formData.name;
		payload.amount = formData.amount;
		payload.withdrawal_cycle = formData.withdrawal_cycle;
		return payload;
	}
}
