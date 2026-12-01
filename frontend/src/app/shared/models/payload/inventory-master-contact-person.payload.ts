export class InventoryMasterContactPersonPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: any): InventoryMasterContactPersonPayload {
		const payload = new InventoryMasterContactPersonPayload();

		payload.id = formData.id;
		payload.is_active = 1;

		return payload;
	}
}