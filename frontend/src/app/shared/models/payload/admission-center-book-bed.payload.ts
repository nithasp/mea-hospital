import { AdmissionCenterBookbedFormModel } from "../forms/admission-center-book-bed";

export class AdmissionCenterBookBedPayload {
	bed_id: number;
	note: string;

	static mapFromFormModel(formData: AdmissionCenterBookbedFormModel): AdmissionCenterBookBedPayload {
		const payload = new AdmissionCenterBookBedPayload();

		// if (formData.bed_id) payload.bed_id = formData.bed_id;
		payload.bed_id = formData.bed_id;
		payload.note = formData.note;

		return payload;
	}
}
