import { PatientOrderFavoriteFormModel } from "../forms/patient-order-favorite.form";
import { PatientOrderLabPayload } from "./patient-order-lab.payload";
import { PatientOrderMedicationPayload } from "./patient-order-medication.payload";
import { PatientOrderNutritionPayload } from "./patient-order-nutrition.payload";
import { PatientOrderProcedurePayload } from "./patient-order-procedure.payload";
import { PatientOrderRadiologyPayload } from "./patient-order-radiology.payload";
import { PatientOrderSupplyPayload } from "./patient-order-supply.payload";

export class PatientOrderFavoritePayload {
	order_no?: number;
	is_active: number;
  favorite_name: string;
  is_favorite: boolean;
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

	static mapFromFormModel(formData: PatientOrderFavoriteFormModel): PatientOrderFavoritePayload {
		const payload = new PatientOrderFavoritePayload();

		if (formData.order_no) payload.order_no = formData.order_no;
		payload.is_active = Number(formData.is_active);

    payload.favorite_name = formData.favorite_name;
    payload.is_favorite = formData.is_favorite;
    payload.radiology = {
			items: formData?.radiology.items.map(row => PatientOrderRadiologyPayload.mapFromFormModel(row))
		};

		payload.lab = {
			items: formData?.lab.items.map(row => PatientOrderLabPayload.mapFromFormModel(row))
		};

		payload.service = {
			items: formData?.procedure.items.map(row => PatientOrderProcedurePayload.mapFromFormModel(row))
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
