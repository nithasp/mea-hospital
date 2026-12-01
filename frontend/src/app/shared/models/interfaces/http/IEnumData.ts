import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface IEnumData extends IConcurrencyRequest {
  name_local: string | null;
	id: number;
	name: string;
	sequence: number;
	is_active: number;
	enum_type: string;
}
