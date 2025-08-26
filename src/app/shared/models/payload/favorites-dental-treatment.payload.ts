import {
	DentalTreatmentFormArrayFromModal,
	DentalTreatmentFormModel
} from "../forms/dental-treatment.form";

export class DentalTreatmentPayload {
	id?: number;
	service_id: number;
	quantity: number;
	tooth_and_areas: Array<{ tooth_id: number; area_ids: number[] }>;
	status_id: number;
	service_start_date: string;
	start_time: string;
	end_time: string;
	duration: string;
	doctor_id: number;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	assigned_to_id: string;
	assigned_to_name: string;
	billing_status_id: number;
	price: number;
	note: string;
	patient_uuid: string;
	patient_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	hospital_uuid: string;
	patient_type: number;

	static mapFromFormModel(formData: DentalTreatmentFormModel): DentalTreatmentPayload {
		const payload = new DentalTreatmentPayload();

		if (formData.id) payload.id = formData.id;

		payload.service_id = formData.service_id;
		payload.quantity = formData.quantity;
		payload.tooth_and_areas = formData?.tooth_and_areas?.selected_items?.map(row => ({
			tooth_id: row.parent_id as number,
			area_ids: row.child_ids as number[]
		}));
		payload.status_id = formData.status_id;
		payload.service_start_date = formData.service_start_date;
		payload.start_time = formData.start_time;
		payload.end_time = formData.end_time;
		payload.duration = formData.duration;
		payload.doctor_id = formData.doctor_id;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_organization_id = formData.doctor_organization_id;
		payload.assigned_to_id = formData.assigned_to_id;
		payload.assigned_to_name = formData.assigned_to_name;
		payload.billing_status_id = formData.billing_status_id;
		payload.price = formData.price;
		payload.note = formData.note;
		payload.patient_uuid = formData.patient_uuid;
		payload.patient_name = formData.patient_name;
		payload.visit_id = formData.visit_id;
		payload.visit_uuid = formData.visit_uuid;
		payload.department_id = formData.department_id;
		payload.department_uuid = formData.department_uuid;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.patient_type = formData.patient_type;

		return payload;
	}
}

export class FavoritesDentalTreatmentPayload {
	favorite_name: string | null;
  favorite_id: number | null
	dental_treatment_list: DentalTreatmentPayload[];

	static mapFromFormModel(formData: DentalTreatmentFormArrayFromModal): FavoritesDentalTreatmentPayload {
		const payload = new FavoritesDentalTreatmentPayload();

		payload.favorite_name = formData.favorite_name;
		payload.dental_treatment_list = formData.dental_treatment_list.map(row =>
			DentalTreatmentPayload.mapFromFormModel(row)
		);
    payload.favorite_id = formData.favorite_id;

		return payload;
	}
}
