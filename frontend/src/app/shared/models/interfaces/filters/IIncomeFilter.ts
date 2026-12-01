import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IIncomeFilter extends ICommonFiltersV2 {
	type?: string;
	is_active?: number;
	id?: string;
}
