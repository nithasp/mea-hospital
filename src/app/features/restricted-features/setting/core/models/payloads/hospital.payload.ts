import { HospitalFormModel } from "../forms/hospital.form";

export class HospitalPayload {
	id: number | null;
	hospital_name: string;
	hospital_code: string;
	hospital_type: number;
	address: string;
	bedCount: number;

	static mapFromFormModel(formData: HospitalFormModel): HospitalPayload {
		const payload = new HospitalPayload();
		payload.id = formData.id;
		payload.hospital_name = formData.name;
		payload.hospital_code = formData.code;
		payload.hospital_type = formData.type;
		payload.address = formData.address;
		payload.bedCount = formData.bedCount;
		return payload;
	}
}
