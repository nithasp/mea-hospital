import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryMasterSupplierFilters extends ICommonFiltersV2 {
	supplier_type?: Array<number>;
	company_remark?: number;
	company_status?: number;
	start_date?: Partial<ICommonDateFilter>;
}
