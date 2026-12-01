import { CatalogMasterFormModel } from "../forms/corp-catalog-master.form";

export class CorpCatalogMasterPayload {
	catalog_name: string;
	catalog_desc: string;
	catalog_desc_local: string;
	is_active: number;

	static mapFromFormModel(formData: CatalogMasterFormModel): CorpCatalogMasterPayload {
		const payload = new CatalogMasterFormModel();
		payload.catalog_name = formData.catalog_name;
		payload.catalog_desc = formData.catalog_desc;
		payload.catalog_desc_local = formData.catalog_desc_local;
		payload.is_active = formData.is_active;

		return payload;
	}
}
