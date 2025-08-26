import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogDrugFamily extends IConcurrencyRequestV2 {
	drug_family_name: string;
	drug_family_description: string;
}
