import { InventoryMasterPONumberFormModel } from "../forms/inventory-master-po-number.form";

export class InventoryMasterPONumberPayload {
	id?: number;
	is_active: number;
  prefix: string;
	description: string;

	static mapFromFormModel(formData: InventoryMasterPONumberFormModel): InventoryMasterPONumberPayload {
		const payload = new InventoryMasterPONumberPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.prefix = formData.prefix;
		payload.description = formData.description

		return payload;
	}
}
