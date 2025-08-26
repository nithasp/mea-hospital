import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IHistoryLogFilter extends ICommonFiltersV2 {
	keyword: string;
	key_column_value: number;
	key_column_name?: string;
}
