import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryWaitingReceiveFilters extends ICommonFiltersV2 {
	dispatch_type?: Array<number>; 
  priority?: Array<number>; 
  stock_detail?: number
  dispatched_from?:Array<number>;
  fulfillment_status?: Array<number>;
  dispatch_date?:Partial<ICommonDateFilter>;
}