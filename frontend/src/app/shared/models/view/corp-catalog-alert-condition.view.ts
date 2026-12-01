import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogAlertCondition } from "../interfaces/http/ICorpCatalogAlertCondition";

export class CorpCatalogAlertConditionViewModel extends ConcurrencyRequestV2 {
	alert_condition_name: string;
	alert_condition_status: number;

	static mapFromHttpModel(httpData: ICorpCatalogAlertCondition): CorpCatalogAlertConditionViewModel {
		const viewData = new CorpCatalogAlertConditionViewModel();
		viewData.id = httpData.id;
		viewData.alert_condition_name = httpData.alert_condition_name;
		viewData.alert_condition_status = httpData.alert_condition_status;
		viewData.is_active = httpData.is_active;
		return viewData;
	}
}
