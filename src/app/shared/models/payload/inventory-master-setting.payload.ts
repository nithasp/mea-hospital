import { InventoryMasterSettingFormModel } from "../forms/inventory-master-setting.form";

export class InventoryMasterSettingPayload {
	id?: number;
	value_number: number;
	value_double: number;
	message: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterSettingFormModel): InventoryMasterSettingPayload {
		const payload = new InventoryMasterSettingPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
    
    payload.value_number = formData.value_number;
		payload.value_double = formData.value_double;
    payload.message = formData.message;
		payload.module = formData.module;
		payload.type = formData.type;

		return payload;
	}
}
