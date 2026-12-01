import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IInventoryMasterSupplierManagementItemListVendor } from "../interfaces/http/IInventoryMasterSupplierManagmentItemList";

export class InventoryMasterSupplierManagementItemListVendorViewModel extends ConcurrencyRequestV2  {

  vendor_id: string;
  vendor_name: string;
 
  static mapFromHttpModel(httpData: IInventoryMasterSupplierManagementItemListVendor): InventoryMasterSupplierManagementItemListVendorViewModel {
    
    const viewData = new InventoryMasterSupplierManagementItemListVendorViewModel();
    viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.vendor_id = httpData.vendor_id;
    viewData.vendor_name = httpData.vendor_name;
   
    return viewData;
  }
}