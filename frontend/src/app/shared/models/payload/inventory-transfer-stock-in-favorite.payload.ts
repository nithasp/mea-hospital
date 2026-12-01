import { InventoryTransferStockInFavoriteFormModel } from "../forms/inventory-transfer-stock-in-favorite.form";

export class InventoryTransferStockInFavoritePayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: InventoryTransferStockInFavoriteFormModel): InventoryTransferStockInFavoritePayload {
		const payload = new InventoryTransferStockInFavoritePayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
