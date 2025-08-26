import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IInventoryItemFilter extends ICommonFiltersV2 {
	inventory_type?: number[] | null;
	stock_status?: number;
	category_id?: number;
	sub_category_id?: number;
	start_date?: {
		type: string;
		date?: string;
		date_from?: string;
		date_to?: string;
	};
}

export interface IInventorySupplierItemFilter extends ICommonFiltersV2 {
	inventory_item_info_id: number;
}
