import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogMaster extends IConcurrencyRequestV2 {
	catalog_name: string;
	catalog_desc: string;
	catalog_desc_local: string;
}
