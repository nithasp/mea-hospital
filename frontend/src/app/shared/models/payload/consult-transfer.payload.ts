import { ConsultTransferFormModel } from "../forms/consult-transfer.form";

export class ConsultTransferPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: ConsultTransferFormModel): ConsultTransferPayload {
		const payload = new ConsultTransferPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
