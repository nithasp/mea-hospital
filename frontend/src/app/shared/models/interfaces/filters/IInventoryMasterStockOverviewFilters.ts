import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryMasterStockOverviewFilters extends ICommonFiltersV2 {
	stock_category?: Array<string>;
	stock_category_id?: Array<number>;
	stock_type?: Array<string>;
	stock_type_id?: Array<number>;
	department_uuid?: Array<string>;
	station_uuid?: Array<string>;
  institution_type?:Array<number>;
}

export interface IInventoryMasterStockOverviewStockCategoryFilters extends ICommonFiltersV2 {
	type: string;
	module: string;
}
