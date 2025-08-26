import { isEmpty } from "lodash";
import { CorpCatalogUnitFormModel } from "../forms/corp-catalog-unit.form";

export class CorpCatalogUnitPayload {
	id?: number;
	unit_english: string;
	unit_local: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogUnitFormModel): CorpCatalogUnitPayload {
		const payload = new CorpCatalogUnitPayload();
		payload.id = formData.id;
		payload.unit_english = formData.unit_english;
		payload.unit_local = isEmpty(formData.unit_local) ? formData.unit_english : formData.unit_local;
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = !!formData.is_active ? 1 : 0;

		if (!payload.id) delete payload.id;

		return payload;
	}
}
