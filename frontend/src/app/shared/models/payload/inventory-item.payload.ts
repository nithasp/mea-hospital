import { InventoryItemFormModel } from "../forms/inventory-item.form";

export class InventoryItemPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: InventoryItemFormModel): InventoryItemPayload {
		const payload = new InventoryItemPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
