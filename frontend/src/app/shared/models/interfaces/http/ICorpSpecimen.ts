import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface ICropSpecimen {
	id: number;
	specimen_id: string;
	specimen_detail: string;
	is_active: number;
	created_at: string;
	updated_at: string;
	delete_at: number;
	created_by: number;
	updated_by: number;
	deleted_by: number;
}
