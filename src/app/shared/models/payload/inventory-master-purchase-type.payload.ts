import { InventoryMasterPurchaseTypeFormModel } from "../forms/inventory-master-purchase-type.form";

export class InventoryMasterPurchaseTypePayload {
	id?: number;
	is_active: number;
  purchase_type_id: number;
	purchase_type_name: string;

	static mapFromFormModel(formData: InventoryMasterPurchaseTypeFormModel): InventoryMasterPurchaseTypePayload {
		const payload = new InventoryMasterPurchaseTypePayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.purchase_type_id = formData.purchase_type_id;
		payload.purchase_type_name = formData.purchase_type_name
    
		return payload;
	}
}
