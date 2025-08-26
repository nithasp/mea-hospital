import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface ICorpServiceItemFilter extends ICommonFiltersV2 {
	id?: string;
	is_active?: number;
	is_billing?:number;
}
