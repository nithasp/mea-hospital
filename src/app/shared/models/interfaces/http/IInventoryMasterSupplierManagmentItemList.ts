import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { IInventoryMasterUnit } from "./IInventoryMasterUnit";

export interface IInventoryMasterSupplierManagementItemList extends IConcurrencyRequestV2 {

  vendor_id: IInventoryMasterSupplierManagementItemListVendor;
  purchasing_item_name: string;
  tmptpu: string;
  stock_keeping_unit: IInventoryMasterUnit;
  sku_to_du: string;
  purchase_price: number;
  inventory_item_details : IInventoryMasterSupplierManagementItemListInventoryItemDetails;
}
export interface IInventoryMasterSupplierManagementItemListInventoryItemDetails extends IConcurrencyRequestV2 {
  item_id: string;
  item_name: string;
  inventory_type: EnumV2ViewModel
}

export interface IInventoryMasterSupplierManagementItemListVendor extends IConcurrencyRequestV2 {
  vendor_id: string;
  vendor_name: string; 
}

