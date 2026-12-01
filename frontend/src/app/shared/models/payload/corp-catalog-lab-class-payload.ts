import { CorpCatalogLabClassFormModel } from "../forms/corp-catalog-lab-class.form";

export class CorpCatalogLabClassPayload {
	id?: number;
	lab_class_id: string;
	lab_class_name: string;
	lab_class_description: string;
	connect_to_lis: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogLabClassFormModel): CorpCatalogLabClassPayload {
		const payload = new CorpCatalogLabClassPayload();
		payload.id = formData.id;
		payload.lab_class_id = formData.lab_class_id;
		payload.lab_class_name = formData.lab_class_name;
		payload.lab_class_description = formData.lab_class_description;
		payload.connect_to_lis = formData.connect_to_lis ? "Y" : "N";
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = formData.is_active;

		return payload;
	}
}
