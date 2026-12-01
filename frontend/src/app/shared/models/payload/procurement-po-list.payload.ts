import { ProcurementPOListFormModel } from "../forms/procurement-po-list.form";

export class ProcurementPOListPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: ProcurementPOListFormModel): ProcurementPOListPayload {
		const payload = new ProcurementPOListPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
