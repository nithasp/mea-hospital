import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogSpecimen extends IConcurrencyRequestV2 {
	specimen_id: string;
	specimen_detail: string;
	module: string;
	type: string;
}
