import { InventoryMasterStockCategoryFormModel } from "../forms/inventory-master-stock-category";

export class InventoryMasterStockCategoryPayload {
	id?: number;
  stock_category_id: number;
	stock_category_name: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterStockCategoryFormModel): InventoryMasterStockCategoryPayload {
		const payload = new InventoryMasterStockCategoryPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.stock_category_id = formData.stock_category_id;
		payload.stock_category_name = formData.stock_category_name;

		return payload;
	}
}
