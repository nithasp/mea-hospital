import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IMedicalCodeFilter extends ICommonFiltersV2 {
	master_code_id?: string;
	child?: boolean;
	is_active?: number;
	code_name?: string;
	code_id?: string;
	english_name?: string;
	regional_name?: string;
}
