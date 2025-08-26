import { AdmitRequestFormModel } from "../forms/admit-request.form";

export class AdmitRequestPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: AdmitRequestFormModel): AdmitRequestPayload {
		const payload = new AdmitRequestPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
