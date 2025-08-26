import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryItemDispenseHistoryFilter extends ICommonFiltersV2 {
	inventory_item_info_id?: number;
	dispensing_date?: Partial<ICommonDateFilter>;
  stock_id?: number;
  department_id?: number;
}
