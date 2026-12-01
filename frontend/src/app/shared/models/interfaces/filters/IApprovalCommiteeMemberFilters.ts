import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IApprovalCommiteeMemberFilters extends ICommonFiltersV2 {
	role?: string | undefined;
	name?: string | undefined;
	user_type?: number[];
	is_active: number;
}
