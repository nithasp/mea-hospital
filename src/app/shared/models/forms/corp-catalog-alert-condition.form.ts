import { FormControl } from "@angular/forms";
import { CorpCatalogAlertConditionViewModel } from "../view/corp-catalog-alert-condition.view";

interface ICorpCatalogAlertConditionForm {
	id: FormControl<number | null> | number | null;
	alert_condition_name: FormControl<string | null> | string | null;
	alert_condition_status: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class CorpCatalogAlertConditionForm implements ICorpCatalogAlertConditionForm {
	id = new FormControl<number | null>(null);
	alert_condition_name = new FormControl<string | null>(null);
	alert_condition_status = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
}

export class CorpCatalogAlertConditionFormModel implements ICorpCatalogAlertConditionForm {
	id: number;
	alert_condition_name: string;
	alert_condition_status: number;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogAlertConditionViewModel): CorpCatalogAlertConditionFormModel {
		const formData = new CorpCatalogAlertConditionFormModel();
		formData.id = viewData.id;
		formData.alert_condition_name = viewData.alert_condition_name;
		formData.alert_condition_status = viewData.alert_condition_status;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
