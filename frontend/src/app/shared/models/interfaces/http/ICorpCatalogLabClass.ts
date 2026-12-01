import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogLabClass extends IConcurrencyRequestV2 {
	lab_class_id: string;
	lab_class_name: string;
	lab_class_description: string;
	module: string;
	type: string;
	connect_to_lis: string;
}
