import { InventoryPurchaseRequestFormModel } from "../forms/inventory-purchase-request.form";

export class InventoryWaitingReceivePayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: InventoryPurchaseRequestFormModel): InventoryWaitingReceivePayload {
		const payload = new InventoryWaitingReceivePayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
