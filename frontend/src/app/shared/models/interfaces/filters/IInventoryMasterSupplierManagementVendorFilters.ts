import { ICommonFiltersV2,ICommonDateFilter } from "@shared/models/interfaces/base/IFiltersV2";

export interface IInventoryMasterSupplierManagementVendorFilters extends ICommonFiltersV2{
  start_date?: Partial<ICommonDateFilter>;
  company_remark?: number;
  company_status?: number;
  vendor_id?: number;
  supplier_id?: number;
  supplier_type?: string;
  updated_date?:Partial<ICommonDateFilter>;
  inventory_type?: number[];
  sku_id?: number[];
}