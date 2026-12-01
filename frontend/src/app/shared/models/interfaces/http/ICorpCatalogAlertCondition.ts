import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogAlertCondition extends IConcurrencyRequestV2 {
	alert_condition_name: string;
	alert_condition_status: number;
}
