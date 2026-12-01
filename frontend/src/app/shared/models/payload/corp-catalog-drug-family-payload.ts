import { CorpCatalogDrugFamilyFormModel } from "../forms/corp-catalog-drug-family.form";

export class CorpCatalogDrugFamilyPayload {
	id?: number;
	drug_family_name: string;
	drug_family_description: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogDrugFamilyFormModel): CorpCatalogDrugFamilyPayload {
		const payload = new CorpCatalogDrugFamilyPayload();
		payload.id = formData.id;
		payload.drug_family_name = formData.drug_family_name;
		payload.drug_family_description = formData.drug_family_description;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
