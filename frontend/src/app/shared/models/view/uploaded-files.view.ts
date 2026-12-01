import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IUploadedFiles } from "../interfaces/http/IUploadedFile";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class UploadedFilesViewModal extends ConcurrencyRequest {
	id: number;
	file_name: string;
	module_name: string;
	path: string;
	status: string;
	created_at: string;
	created_by: number;
	created_by_name: string;
	updated_at?: string;
	updated_by?: number;
	updated_by_name: string;
	reason?: string;

	static mapFromHttpModel(httpData: IUploadedFiles): UploadedFilesViewModal {
		const viewData = new UploadedFilesViewModal();
		viewData.id = httpData.id;
		viewData.file_name = httpData.file_name;
		viewData.module_name = httpData.module_name;
		viewData.path = httpData.path;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.reason = httpData.reason;
		return viewData;
	}
}
