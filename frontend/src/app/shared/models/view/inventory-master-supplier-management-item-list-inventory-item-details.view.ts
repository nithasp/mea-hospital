import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { IInventoryMasterSupplierManagementItemListInventoryItemDetails } from "../interfaces/http/IInventoryMasterSupplierManagmentItemList";


export class InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel extends ConcurrencyRequestV2  {
  
  item_id:string;
  item_name:string;
  inventory_type: EnumV2ViewModel 
 

  static mapFromHttpModel(httpData: IInventoryMasterSupplierManagementItemListInventoryItemDetails): InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel {
    
    const viewData = new InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel();

    viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.item_id = httpData.item_id;
    viewData.item_name = httpData.item_name;
    viewData.inventory_type = EnumV2ViewModel.mapFromHttpModel(httpData.inventory_type ?? {});

    return viewData;
  }
}