import { ICommonDateFilter, ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IInventoryMasterInventoryItemFilters extends ICommonFiltersV2 {
	inventory_type?: number[] | null;
	stock_status?: number;
	category_id?: number;
	sub_category_id?: number;
	start_date?: ICommonDateFilter;
	stock_overview?: number | null;
  request_to_stock?: number | null;
}

export interface IInventorySupplierItemFilter extends ICommonFiltersV2 {
	inventory_item_info_id: number;
}
