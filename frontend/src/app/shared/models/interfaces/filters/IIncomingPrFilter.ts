import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IIncomingPrFilter extends ICommonFiltersV2 {
	inventory_types?: number[];
	pr_types?: number[];
	priority?: number[];
	pr_date?: {
		type: "exact" | "range";
		date?: string;
		date_from?: string;
		date_to?: string;
	};
	pr_status?: number[];
	stock_detail?: number;
	cost_center?: string;
}
