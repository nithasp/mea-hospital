import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface IPatientOrderNote extends IConcurrencyRequest {
	id: number;
	visit_uuid: string;
	note: string | null;
	order_module: string;
	is_active: number;
}
