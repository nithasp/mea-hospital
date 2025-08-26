import { InventoryMasterProjectFormModel } from "../forms/inventory-master-project.form";

export class InventoryMasterProjectPayload {
	id?: number;
	is_active: number;
  project_id: number;
	project_name: string;

	static mapFromFormModel(formData: InventoryMasterProjectFormModel): InventoryMasterProjectPayload {
		const payload = new InventoryMasterProjectPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.project_id = formData.project_id;
		payload.project_name = formData.project_name

		return payload;
	}
}
