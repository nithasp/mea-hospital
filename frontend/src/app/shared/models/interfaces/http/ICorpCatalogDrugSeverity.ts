import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogDrugSeverity extends IConcurrencyRequestV2 {
	severity_type: string;
	color_code: string;
	severity_status: number;
}
