import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IAttachmentV2 extends IConcurrencyRequestV2 {
	file_path: string;
	file_name: string;
	original_file_name: string;
	thumbnail_file_name: string;
	module: string;
	type: string;
	thumbnail_path: string;
	parent_id: number;
}

export interface IFormAttachmentV2 extends IConcurrencyRequestV2 {
	title: string;
	desc: string;
	type: string;
	file: string;
	size: string;
}
