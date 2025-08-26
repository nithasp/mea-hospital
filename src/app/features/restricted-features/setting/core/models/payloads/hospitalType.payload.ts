import { HospitalTypeFormModel } from "../forms/hospitalType.form";

export class AddHospitalTypePayload {
	name: string;

	static mapFromFormModel(formData: HospitalTypeFormModel): AddHospitalTypePayload {
		const payload = new AddHospitalTypePayload();
		payload.name = formData.name;
		return payload;
	}
}

export class UpdateHospitalTypePayload {
	id: number;
	name: string;

	static mapFromFormModel(formData: HospitalTypeFormModel): UpdateHospitalTypePayload {
		const payload = new UpdateHospitalTypePayload();
		payload.id = formData.id || 0;
		payload.name = formData.name;
		return payload;
	}
}
