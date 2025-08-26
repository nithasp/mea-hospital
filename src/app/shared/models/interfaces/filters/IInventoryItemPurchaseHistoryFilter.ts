import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryItemPurchaseHistoryFilter extends ICommonFiltersV2 {
	inventory_item_info_id?: number;
	purchase_order_date?: Partial<ICommonDateFilter>;
  vendor_id?: number;
  stock_id?: number;
}
