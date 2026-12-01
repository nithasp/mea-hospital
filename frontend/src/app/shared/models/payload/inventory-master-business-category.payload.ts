import { InventoryMasterBusinessCategoryFormModel } from "../forms/inventory-master-business-category";

export class InventoryMasterBusinessCategoryPayload {
	id?: number;
  business_category_id: number;
	business_category_name: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterBusinessCategoryFormModel): InventoryMasterBusinessCategoryPayload {
		const payload = new InventoryMasterBusinessCategoryPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.business_category_id = formData.business_category_id;
		payload.business_category_name = formData.business_category_name

		return payload;
	}
}
