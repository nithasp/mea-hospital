import { WardSetupWardFormModel } from "../forms/ward-setup-ward-form";

export class WardSetupWardPayload {
	id?: number;
	is_active: number;

	ward_id?: string;
	ward_name: string;
	hospital_uuid: string;
	hospital_name: string;
	building_name: string;
	building_uuid: string;
	floor_name: string;
	floor_uuid: string;
	department_name: string;
	department_uuid: string;
	station_name: string;
	station_uuid: string;
	note: string;
	pharmacy_outlet: number;
	lab_outlet: number;
	radiology_outlet: number;

	static mapFromFormModel(formData: WardSetupWardFormModel): WardSetupWardPayload {
		const payload = new WardSetupWardPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		payload.ward_name = formData.ward_name;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.hospital_name = formData.hospital_name;
		payload.building_name = formData.building_name;
		payload.building_uuid = formData.building_uuid;
		payload.floor_name = formData.floor_name;
		payload.floor_uuid = formData.floor_uuid;
		payload.department_name = formData.department_name;
		payload.department_uuid = formData.department_uuid;
		payload.station_name = formData.station_name;
		payload.station_uuid = formData.station_uuid;
		payload.note = formData.note;
		payload.pharmacy_outlet = formData.pharmacy_outlet;
		payload.lab_outlet = formData.lab_outlet;
		payload.radiology_outlet = formData.radiology_outlet;

		return payload;
	}
}
