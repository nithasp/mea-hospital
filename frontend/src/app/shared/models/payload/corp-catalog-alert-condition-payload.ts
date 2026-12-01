import { CorpCatalogAlertConditionFormModel } from "../forms/corp-catalog-alert-condition.form";

export class CorpCatalogAlertConditionPayload {
	id?: number;
	alert_condition_name: string;
	alert_condition_status: number;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogAlertConditionFormModel): CorpCatalogAlertConditionPayload {
		const payload = new CorpCatalogAlertConditionPayload();
		payload.id = formData.id;
		payload.alert_condition_name = formData.alert_condition_name;
		payload.alert_condition_status = formData.alert_condition_status;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
