import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface ICorpLabGroupFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	specimen?: string;
	lab_class?: string;
	start_date?: string;
}
