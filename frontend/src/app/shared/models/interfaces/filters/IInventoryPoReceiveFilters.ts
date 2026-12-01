import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryPoReceiveFilters extends ICommonFiltersV2 {
	po_type?: Array<number>; 
	inventory_type?: Array<number>;
  category?: number | null;
  sub_category?: number | null;	
  priority?: Array<number>;
  po_status?: Array<number>;
  stock_list?: Array<number>;  
  receive_type?: Array<number>;	
  receive_date?: ICommonDateFilter;
  wrong_inv?:boolean;
  create_by?:Array<string>
}