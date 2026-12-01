import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

export interface IChronicDiseaseMaster extends IConcurrencyRequest {
	id: number | null;
	english_name: string;
	regional_name: string | null;
	is_active: number;
	type?: string;
}
