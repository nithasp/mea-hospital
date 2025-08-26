import { PatientOrderRadiologyFormModel } from "../forms/patient-order-radiology.form";

export class PatientOrderRadiologyPayload {
	order_item_id: number;
	instruction: string;
	instruction_local: string;
	modality_id: number;
	severity_id: number;
	radiology_id: number;
	order_item_status: string;
	price: number;
	order_reason: string;
	order_alert: number;
	medical_package_item_id: number | null;
	order_quantity: number | null;

	static mapFromFormModel(
		formData: PatientOrderRadiologyFormModel,
		defaultSeverityId: number | null = null
	): PatientOrderRadiologyPayload {
		const payload = new PatientOrderRadiologyPayload();

		payload.order_item_id = formData.order_item_id;
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.modality_id = formData.modality_id;
		payload.severity_id = formData.severity_id ?? defaultSeverityId;
		payload.radiology_id = formData.radiology_id;
		payload.order_item_status = formData.order_item_status;
		payload.price = formData.price;
		payload.order_reason = formData.order_reason;
		payload.order_alert = formData.order_alert;
		payload.medical_package_item_id = formData.medical_package_item_id ?? null;
		payload.order_quantity = formData.order_qty ?? null;

		return payload;
	}
}
