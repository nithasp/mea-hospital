import { IPDPharmacyMedicationFormModel } from "../forms/i-pd-pharmacy-medication.form";

export class IPDPharmacyMedicationPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: IPDPharmacyMedicationFormModel): IPDPharmacyMedicationPayload {
		const payload = new IPDPharmacyMedicationPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
