import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface CropLabClass extends IConcurrencyRequest {
	id: number;
	lab_class_id: string;
	lab_class_name: string;
	connect_to_lis: string;
	is_active: number;
	created_at: string;
	updated_at: string;
	delete_at: string;
	created_by: number;
	updated_by: number;
	deleted_by: number;
}
