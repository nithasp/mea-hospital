import { CorpCatalogDrugSeverityFormModel } from "../forms/corp-catalog-drug-severity.form";

export class CorpCatalogDrugSeverityPayload {
	id?: number;
	severity_type: string;
	color_code: string;
	severity_status: number;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogDrugSeverityFormModel): CorpCatalogDrugSeverityPayload {
		const payload = new CorpCatalogDrugSeverityPayload();
		payload.id = formData.id;
		payload.severity_type = formData.severity_type;
		payload.color_code = formData.color_code;
		payload.severity_status = formData.severity_status;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
