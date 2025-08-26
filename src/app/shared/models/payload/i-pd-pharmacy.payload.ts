import { IPDPharmacyFormModel } from "../forms/i-pd-pharmacy.form";

export class IPDPharmacyPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: IPDPharmacyFormModel): IPDPharmacyPayload {
		const payload = new IPDPharmacyPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
