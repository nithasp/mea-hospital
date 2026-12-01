import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogDrugType extends IConcurrencyRequestV2 {
	drug_name: string;
	drug_description: string;
}
