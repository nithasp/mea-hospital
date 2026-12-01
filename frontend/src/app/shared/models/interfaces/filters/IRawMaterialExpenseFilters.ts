import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IRawMaterialExpenseFilters extends ICommonFiltersV2 {
	date_range?: Partial<ICommonDateFilter>;
}
