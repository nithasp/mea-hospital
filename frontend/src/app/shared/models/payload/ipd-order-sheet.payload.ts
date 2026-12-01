import { PatientOrderFormModel } from "../forms/patient-order.form";
import { IpdOrderSheetMedicationPayload } from "./ipd-order-sheet-medication.payload";
import { IpdOrderSheetCustomPayload } from "./ipd-order-sheet-custom.payload";

import { IpdOrderSheetRadiologyPayload } from "./ipd-order-sheet-radiology.payload";
import { IpdOrderSheetLabPayload } from "./ipd-order-sheet-lab-payload";
import { IpdOrderSheetNutritionPayload } from "./ipd-order-sheet-nutrition-payload";
import { IpdOrderSheetSupplyPayload } from "./ipd-order-sheet-supply-payload";
import { IpdOrderSheetProcedurePayload } from "./ipd-order-sheet-procedure-payload";

export class IpdOrderSheetPayload {
  admission_id: number;
	order_no: number;
	patient_id: number;
	patient_uuid: string;
	doctor_id: number;
	doctor_uuid: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	patient_type: string;
	instruction: string;
	instruction_local: string;
	order_status: string;
	order_date: string;
	is_active: number;
	hospital_uuid: string;
	organization_uuid: string;
	radiology?: {
		items: IpdOrderSheetRadiologyPayload[];
	};
	lab?: {
		items: IpdOrderSheetLabPayload[];
	};
	service?: {
		items: IpdOrderSheetProcedurePayload[];
	};
	supply?: {
		items: IpdOrderSheetSupplyPayload[];
	};
	medication?: {
		items: IpdOrderSheetMedicationPayload[];
	};
	nutrition?: {
		items: IpdOrderSheetNutritionPayload[];
	};
  custom?: {
		items: IpdOrderSheetCustomPayload[];
	};
  nurse_uuid?:string

	static mapFromFormModel(formData: PatientOrderFormModel): IpdOrderSheetPayload {
		const payload = new IpdOrderSheetPayload();

		payload.order_no = formData.order_no;
		payload.patient_id = formData.patient_id;
		payload.patient_uuid = formData.patient_uuid;
		payload.doctor_id = formData.doctor_id;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.visit_id = formData.visit_id;
		payload.visit_uuid = formData.visit_uuid;
		payload.department_id = formData.department_id;
		payload.department_uuid = formData.department_uuid;
		payload.patient_type = formData.patient_type;
		payload.order_status = formData.order_status;
		payload.order_date = formData.order_date;
		payload.is_active = Number(formData.is_active);
		payload.hospital_uuid = formData.hospital_uuid;
		payload.organization_uuid = formData.organization_uuid;
		payload.radiology = {
			items: formData?.radiology.items.map(row => IpdOrderSheetRadiologyPayload.mapFromModel(row))
		};

		payload.lab = {
			items: formData?.lab.items.map(row => IpdOrderSheetLabPayload.mapFromModel(row))
		};

		payload.service = {
			items: formData?.procedure.items.map(row => IpdOrderSheetProcedurePayload.mapFromModel(row))
		};

		payload.supply = {
			items: formData?.supply.items.map(row => IpdOrderSheetSupplyPayload.mapFromModel(row))
		};

		payload.medication = {
			items: formData?.medication.items.map(row => IpdOrderSheetMedicationPayload.mapFromFormModel(row))
		};

		payload.nutrition = {
			items: formData?.nutrition.items.map(row => IpdOrderSheetNutritionPayload.mapFromModel(row))
		};

    payload.custom = {
			items: formData?.custom.items.map(row => IpdOrderSheetCustomPayload.mapFromFormModel(row))
		};

		return payload;
	}
}

