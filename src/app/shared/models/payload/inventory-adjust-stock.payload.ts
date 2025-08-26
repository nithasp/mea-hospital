import { InventoryAdjustStockFormModel } from "../forms/inventory-adjust-stock.form";

export class InventoryAdjustStockPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: InventoryAdjustStockFormModel): InventoryAdjustStockPayload {
		const payload = new InventoryAdjustStockPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}