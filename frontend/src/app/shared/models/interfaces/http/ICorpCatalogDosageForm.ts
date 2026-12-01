import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogDosageForm extends IConcurrencyRequestV2 {
	form_name: string;
	form_name_local: string;
}
