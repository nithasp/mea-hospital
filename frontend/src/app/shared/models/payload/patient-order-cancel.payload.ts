import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";

export class PatientOrderCancelPayload {
	type: "Lab" | "Radiology" | "Medication" | "Nutrition" | "Service" | "Supply" | "AutoCharge";
	order_item_id: number;
	cancel_reason: string;
	medical_package_type?: MedicalOrderTypeEnum;
	medical_package_item_id?: number;
  station_uuid?: string;
  inventory_item_info_id?: number;

	constructor(
		type: "Lab" | "Radiology" | "Medication" | "Nutrition" | "Service" | "Supply" | "AutoCharge",
		order_item_id: number,
		cancel_reason: string,
		medical_package_type?: MedicalOrderTypeEnum,
		medical_package_item_id?: number,
    station_uuid?: string,
    inventory_item_info_id?: number

	) {
		this.type = type;
		this.order_item_id = order_item_id;
		this.cancel_reason = cancel_reason;
		this.medical_package_type = medical_package_type;
		this.medical_package_item_id = medical_package_item_id;
    this.station_uuid = station_uuid ?? undefined;
    this.inventory_item_info_id = inventory_item_info_id ?? undefined;
	}
}
