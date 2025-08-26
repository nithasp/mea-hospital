import { PatientOrderFormModel } from "../forms/patient-order.form";

import { PatientOrderLabPayload } from "./patient-order-lab.payload";
import { PatientOrderMedicationPayload } from "./patient-order-medication.payload";
import { PatientOrderNutritionPayload } from "./patient-order-nutrition.payload";
import { PatientOrderProcedurePayload } from "./patient-order-procedure.payload";
import { PatientOrderRadiologyPayload } from "./patient-order-radiology.payload";
import { PatientOrderSupplyPayload } from "./patient-order-supply.payload";

export class PatientOrderPayload {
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
	medical_package_id: number | null;
	radiology?: {
		items: PatientOrderRadiologyPayload[];
	};
	lab?: {
		items: PatientOrderLabPayload[];
	};
	service?: {
		items: PatientOrderProcedurePayload[];
	};
	supply?: {
		items: PatientOrderSupplyPayload[];
	};
	medication?: {
		items: PatientOrderMedicationPayload[];
	};
	nutrition?: {
		items: PatientOrderNutritionPayload[];
	};
	nurse_uuid?: string;

	static mapFromFormModel(
		formData: PatientOrderFormModel,
		medicalPackageId: number | null = null,
		defaultSeverityId: number | null = null
	): PatientOrderPayload {
		const payload = new PatientOrderPayload();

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
		payload.medical_package_id = medicalPackageId;
		payload.radiology = {
			items: formData?.radiology.items.map(row => PatientOrderRadiologyPayload.mapFromFormModel(row, defaultSeverityId))
		};

		payload.lab = {
			items: formData?.lab.items.map(row => PatientOrderLabPayload.mapFromFormModel(row, defaultSeverityId))
		};

		payload.service = {
			items: formData?.procedure.items.map(row => PatientOrderProcedurePayload.mapFromFormModel(row, defaultSeverityId))
		};

		payload.supply = {
			items: formData?.supply.items.map(row => PatientOrderSupplyPayload.mapFromFormModel(row))
		};

		payload.medication = {
			items: formData?.medication.items.map(row => PatientOrderMedicationPayload.mapFromFormModel(row))
		};

		payload.nutrition = {
			items: formData?.nutrition.items.map(row => PatientOrderNutritionPayload.mapFromFormModel(row))
		};

		return payload;
	}
}
