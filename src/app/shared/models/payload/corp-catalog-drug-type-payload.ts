import { CorpCatalogDrugTypeFormModel } from "../forms/corp-catalog-drug-type.form";

export class CorpCatalogDrugTypePayload {
	id?: number;
	drug_name: string;
	drug_description?: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogDrugTypeFormModel): CorpCatalogDrugTypePayload {
		const payload = new CorpCatalogDrugTypePayload();
		payload.id = formData.id;
		payload.drug_name = formData.drug_name;
		payload.drug_description = formData.drug_description;
		payload.is_active = !!formData.is_active ? 1 : 0;

		return payload;
	}
}
