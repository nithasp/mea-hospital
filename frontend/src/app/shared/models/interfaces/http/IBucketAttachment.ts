import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IBucketAttachment extends IConcurrencyRequestV2 {
	id: number;
	file_path: string;
	file_name: string;
	original_file_name: string;
	thumbnail_file_name: string;
	module: string;
	type: string;
	thumbnail_path: string;
	parent_id: number;
}
