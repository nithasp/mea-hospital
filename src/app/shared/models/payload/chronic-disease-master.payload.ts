import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

import { ChronicDiseaseMasterFormModel } from "../forms/chronic-disease-master.form";

export class ChronicDiseaseMasterPayload extends ConcurrencyPayload {
	id: number | null;
	english_name: string;
	regional_name: string | null;
	is_active: number;

	static mapFromFormModel(formData: ChronicDiseaseMasterFormModel): ChronicDiseaseMasterPayload {
		let payload = new ChronicDiseaseMasterPayload();
		payload.id = formData.id;
		payload.english_name = formData.english_name;
		payload.regional_name = formData.regional_name;
		payload.is_active = formData.is_active ? 1 : 0;
		return payload;
	}
}
