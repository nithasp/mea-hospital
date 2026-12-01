import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpRadiologyModality extends IConcurrencyRequestV2 {
	modality_id: string;
	modality_name: string;
	modality_desc: string;
	ris_code: string;
	connect_to_ris: string;
	module: string;
	type: string;
}
