import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface IUploadedFiles extends IConcurrencyRequest {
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
}
