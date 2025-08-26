import { isEmpty } from "lodash";
import { InventoryMasterUnitFormModel } from "../forms/inventory-master-unit.form";

export class InventoryMasterUnitPayload {
	id?: number;
  unit_english: string;
	unit_local: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterUnitFormModel): InventoryMasterUnitPayload {
		const payload = new InventoryMasterUnitPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.unit_english = formData.unit_english;
		payload.unit_local = isEmpty(formData.unit_local) ? formData.unit_english : formData.unit_local;
		payload.module = formData.module;
		payload.type = formData.type;

		return payload;
	}
}
