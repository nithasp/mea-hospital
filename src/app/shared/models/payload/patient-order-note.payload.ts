import { PatientOrderNoteFormModel } from "../forms/patient-order-note.form";

export class PatientOrderNotePayload {
	visit_uuid: string;
	order_module: string;
	note: string | null;
	is_active: number;

	static mapFromFormModel(formData: PatientOrderNoteFormModel): PatientOrderNotePayload {
		const payload = new PatientOrderNotePayload();
		payload.visit_uuid = formData.visit_uuid;
		payload.order_module = formData?.order_module;
		payload.note = formData.note;
		payload.is_active = formData?.is_active;
		return payload;
	}
}
