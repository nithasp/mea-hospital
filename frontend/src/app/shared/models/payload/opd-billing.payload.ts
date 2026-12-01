import { OPDBillingFormModel } from "../forms/opd-billing.form"; 

export class OPDBillingPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: OPDBillingFormModel): OPDBillingPayload {
		const payload = new OPDBillingPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
