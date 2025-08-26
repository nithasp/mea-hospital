import { RadiologyModalityFormModel } from "../forms/corp-radiology-modality.form";

export class CorpRadiologyModalityPayload {
	id?: number;
	modality_id: string;
	modality_name: string;
	modality_desc: string;
	ris_code: string;
	connect_to_ris: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: RadiologyModalityFormModel): CorpRadiologyModalityPayload {
		const payload = new CorpRadiologyModalityPayload();
		payload.id = formData.id;
		payload.modality_id = formData.modality_id;
		payload.modality_name = formData.modality_name;
		payload.modality_desc = formData.modality_desc;
		payload.ris_code = formData.ris_code;
		payload.connect_to_ris = formData.connect_to_ris == true ? "Y" : "N";
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = formData.is_active;

		if (!payload.id) delete payload.id;

		return payload;
	}
}
