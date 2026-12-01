import { InventoryMasterItemStatusFormModel } from "../forms/inventory-master-item-status.form";

export class InventoryMasterItemStatusPayload {
	id?: number;
	is_active: number;
	item_status_id: string;
	item_status_name: string;

	static mapFromFormModel(formData: InventoryMasterItemStatusFormModel): InventoryMasterItemStatusPayload {
		const payload = new InventoryMasterItemStatusPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.item_status_id = formData.item_status_id;
		payload.item_status_name = formData.item_status_name;

		return payload;
	}
}
