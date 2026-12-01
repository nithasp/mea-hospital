import { PatientOrderLabFormModel } from "../forms/patient-order-lab.form";

export class PatientOrderLabPayload {
	instruction: string;
	instruction_local: string;
	severity_id: number;
	lab_id: number;
	lab_class_id: number;
	lab_type: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	outlet_id: number;
	price: number;
	lab_specimen_id: number;
	medical_package_item_id: number | null;
	order_quantity: number | null;

	static mapFromFormModel(
		formData: PatientOrderLabFormModel,
		defaultSeverityId: number | null = null
	): PatientOrderLabPayload {
		const payload = new PatientOrderLabPayload();

		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.severity_id = formData.severity_id ?? defaultSeverityId;
		payload.lab_id = formData.lab_item_id;
		payload.lab_class_id = formData.lab_class_id;
		payload.lab_type = formData.lab_type;
		payload.order_item_id = formData.order_item_id;
		payload.order_item_status = formData.order_item_status;
		payload.turn_around_time = formData.turn_around_time;
		payload.turn_around_time_unit = formData.turn_around_time_unit;
		payload.outlet_id = formData.outlet_id;
		payload.price = formData.price;
		payload.lab_specimen_id = formData.lab_specimen_id;
		payload.medical_package_item_id = formData.medical_package_item_id ?? null;
		payload.order_quantity = formData.order_qty ?? null;

		return payload;
	}
}
