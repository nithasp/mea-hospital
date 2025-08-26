import { MedicalRightFormModel } from "../forms/medicalRight.form";

export class UpdateMedicalRightPayload {
	id: number;
	amount: number;

	static mapFromFormModel(formData: MedicalRightFormModel): UpdateMedicalRightPayload {
		const payload = new UpdateMedicalRightPayload();
		payload.id = formData.id || 0;
		payload.amount = formData.amount;
		return payload;
	}
}
