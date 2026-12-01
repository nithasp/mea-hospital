import { getCurrentNursingStation } from "@shared/functions";
import { PatientOrderSupplyFormModel } from "../forms/patient-order-supply.form";

export class PatientOrderSupplyPayload {
	order_item_id: number;
	supply_master: number;
	supply_type: number;
	supply_quantity: number;
	instruction: string;
	instruction_local: string;
	outlet: number;
	price: number;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: number;
	medical_package_item_id: number | null;
	order_quantity: number | null;
  batch_list: string[] | null;
  station_uuid: string;

	static mapFromFormModel(formData: PatientOrderSupplyFormModel): PatientOrderSupplyPayload {
		const payload = new PatientOrderSupplyPayload();
		payload.order_item_id = formData.order_item_id;
		payload.supply_master = formData.supply_master;
		payload.supply_type = formData.supply_type;
		payload.supply_quantity = formData.supply_quantity ?? 0;
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.outlet = formData.outlet;
		payload.price = formData.price;
		payload.order_reason = formData.order_reason;
		payload.order_alert = formData.order_alert;
		payload.order_item_status = formData.order_item_status;
		payload.unit_id = formData.unit_id;
		payload.medical_package_item_id = formData.medical_package_item_id ?? null;
		payload.order_quantity = formData.order_qty ?? formData.supply_quantity ?? null;
    payload.batch_list = formData.batch ?? [];
    payload.station_uuid = getCurrentNursingStation();

		return payload;
	}
}
