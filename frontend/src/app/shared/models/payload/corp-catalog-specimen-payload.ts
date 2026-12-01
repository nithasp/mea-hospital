import { CorpCatalogSpecimenFormModel } from "../forms/corp-catalog-specimen.form";

export class CorpCatalogSpecimenPayload {
	id?: number;
	specimen_id: string;
	specimen_detail: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogSpecimenFormModel): CorpCatalogSpecimenPayload {
		const payload = new CorpCatalogSpecimenPayload();
		payload.id = formData.id;
		payload.specimen_id = formData.specimen_id;
		payload.specimen_detail = formData.specimen_detail;
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
