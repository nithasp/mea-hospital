import { CorpCatalogDosageFormModel } from "../forms/corp-catalog-dosage-form.form";

export class CorpCatalogDosageFormPayload {
	id?: number;
	form_name: string;
	form_name_local: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogDosageFormModel): CorpCatalogDosageFormPayload {
		const payload = new CorpCatalogDosageFormPayload();
		payload.id = formData.id;
		payload.form_name = formData.form_name;
		payload.form_name_local = formData.form_name_local;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
