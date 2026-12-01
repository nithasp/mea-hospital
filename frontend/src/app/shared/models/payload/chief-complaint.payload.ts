import { ChiefComplaintFormDataModel } from "@shared/models/forms/chief-complaint.form";

export class ChiefComplaintPayload {
	chiefComplaint: string | null;
	presentIllness: string | null;

	static mapForPayload(formData: ChiefComplaintFormDataModel) {
		const payload = new ChiefComplaintPayload();
		payload.chiefComplaint = formData.chiefComplaint || null;
		payload.presentIllness = formData.presentIllness || null;
		return payload;
	}
}
