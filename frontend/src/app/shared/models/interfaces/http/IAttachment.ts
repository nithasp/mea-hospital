import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

import { IConcurrencyRequest } from "../base/IConcurrency";

export interface IAttachment extends IConcurrencyRequest {
	idUlid: string | null;
	fileName: string;
	originalFileName: string;
	path: string;
	sizeInKb: number;
	mimeType: string;
	updatedBy?: IRecordedBy;
	updatedAt: string;
	isNotSaved?: boolean;
	idInt: number;
	documentIdUlid: string;
	documentPath: string;
}

export interface IFormAttachment extends IConcurrencyRequest {
	id: string;
	title: string;
	desc: string;
	type: string;
	file: string;
	size: string;
}
