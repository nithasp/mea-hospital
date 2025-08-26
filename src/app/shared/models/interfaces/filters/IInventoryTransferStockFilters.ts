import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryTransferStockFilters extends ICommonFiltersV2 {
	stock_type?: Array<string>;
	stock_type_id?: Array<number>;
	department_uuid?: Array<string>;
	station_uuid?: Array<string>;
	request_date?: ICommonDateFilter;
  stock_overview?: number | null;
	request_to?: string;
  request_from?: string;
	tr_status?: Array<number>;
	fulfillment_status?: Array<number>;
	priority?: Array<number>;
}
