import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterSupplierManagementItemList } from "../interfaces/http/IInventoryMasterSupplierManagmentItemList";
  import { formatLocalDateTime } from "@shared/functions/date.functions";
  import { InventoryMasterUnitViewModel } from "./inventory-master-unit.view";
  import { InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel } from "./inventory-master-supplier-management-item-list-inventory-item-details.view";
  import { InventoryMasterSupplierManagementItemListVendorViewModel } from "./inventory-master-supplier-management-item-list-vendor.view"; 

export class InventoryMasterSupplierManagementItemListViewModel extends ConcurrencyRequestV2 {
  purchasing_item_name: string;
  tmptpu: string;
  stock_keeping_unit: InventoryMasterUnitViewModel;
  sku_to_du: string;
  purchase_price: number;
  vendor_id: InventoryMasterSupplierManagementItemListVendorViewModel;
  inventory_item_details:InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel;

  static mapFromHttpModel(httpData: IInventoryMasterSupplierManagementItemList): InventoryMasterSupplierManagementItemListViewModel {
		const viewData = new InventoryMasterSupplierManagementItemListViewModel();
    viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.purchasing_item_name = httpData.purchasing_item_name;
    viewData.tmptpu = httpData.tmptpu
    viewData.stock_keeping_unit = InventoryMasterUnitViewModel.mapFromHttpModel(httpData.stock_keeping_unit ?? {});
    viewData.sku_to_du = httpData.sku_to_du;
    viewData.purchase_price = httpData.purchase_price;
    viewData.vendor_id = InventoryMasterSupplierManagementItemListVendorViewModel.mapFromHttpModel(httpData.vendor_id ?? {});
    viewData.inventory_item_details = InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel.mapFromHttpModel(httpData.inventory_item_details ?? {});
    return viewData;
  }

}