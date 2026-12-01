import { IPDPharmacySupplyFormModel } from "../forms/i-pd-pharmacy-supply.form";

export class IPDPharmacySupplyPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: IPDPharmacySupplyFormModel): IPDPharmacySupplyPayload {
		const payload = new IPDPharmacySupplyPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
