import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryPurchaseRequestItemListViewModel, InventoryPurchaseRequestViewModel } from "../view/inventory-purchase-request.view";
import { InventoryMasterInventoryItemViewModel } from "../view/inventory-master-inventory-item.view";
import { IVendor } from "../interfaces/http/IInventoryMasterInventoryItem";
import { AttachmentV2ViewModel } from "../view/attachementv2.view";

interface IInventoryPurchaseRequestForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
  stock_id: FormControl<number | null> | number | null;
  items_type: FormControl<number | null> | number | null;
  items_type_name : FormControl<string | null> | string | null;
  pr_no: FormControl<string | null> | string | null;
  pr_type : FormControl<number | null> | number | null;
  pr_type_name: FormControl<string | null> | string | null;
  budget_type : FormControl<string | null> | string | null;
  budget_sub_type : FormControl<string | null> | string | null;
  pr_document: FormControl<number | null> | number | null;
  pr_document_detail: FormControl<AttachmentV2ViewModel | null> | AttachmentV2ViewModel | null;
	priority: FormControl<number | null> | number | null;
  priority_name: FormControl<string | null> | string | null;
  pr_note: FormControl<string | null> | string | null;

  
}

export class InventoryPurchaseRequestForm implements IInventoryPurchaseRequestForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
  stock_id =  new FormControl<number | null>(null);
  pr_no = new FormControl<string | null>(null);
  pr_type =  new FormControl<number | null>(null);
  pr_type_name = new FormControl<string | null>(null);
  items_type = new FormControl<number | null>(null, Validators.required);
  items_type_name = new FormControl<string | null>(null);
  budget_type = new FormControl<string | null>(null);
  budget_sub_type = new FormControl<string | null>(null);
  pr_document = new FormControl<number | null>(null);
  pr_document_detail = new FormControl<AttachmentV2ViewModel | null>(null);
	priority = new FormControl<number | null>(null, [Validators.required]);
  priority_name = new FormControl<string | null>(null);
  pr_note = new FormControl<string | null>(null); 
  purchase_request_item  = new FormArray<FormGroup<PurchaseRequestItemForm>>([]);
}

export class InventoryPurchaseRequestFormModel {
	id: number;
	is_active: number;
  stock_id: number;
  pr_no: string;
  pr_type: number;
  budget_type: string;
  budget_sub_type: string;
  priority: number;
  priority_name : string;
  pr_note: string;
  pr_document: number;
  items_type: number;
  items_type_name : string;
  pr_document_detail : AttachmentV2ViewModel;
  purchase_request_item: PurchaseRequestItemFormModel[];

	static mapFromViewModel(viewData: InventoryPurchaseRequestViewModel): InventoryPurchaseRequestFormModel {
		const formData = new InventoryPurchaseRequestFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
    formData.pr_type = viewData?.pr_type_id;
    formData.budget_sub_type = viewData?.budget_sub_type;
    formData.budget_type = viewData?.budget_type;
    formData.priority_name = viewData?.priority_name;
    formData.priority = viewData?.priority;
    formData.pr_note = viewData?.pr_notes;
    formData.pr_document_detail = viewData?.pr_document_detail;
    formData.pr_document = viewData?.pr_document;
    formData.pr_no = viewData?.pr_no;
    formData.items_type = viewData?.item_type;
    formData.items_type_name = viewData?.item_type_name;
    formData.purchase_request_item = viewData?.purchase_request_items ? viewData?.purchase_request_items?.map(item =>  PurchaseRequestItemFormModel.mapFromViewModel(item)) : [];
    console.log("formData", formData);
		return formData;
	}
}

interface IPurchaseRequestItemForm {

	id: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
	required_qty: FormControl<number | null> | number | null;
  inventory_type_id: FormControl<number | null> | number | null;
	inventory_type_name: FormControl<string | null> | string | null;
  unit_id: FormControl<number | null> | number | null;
	unit_name: FormControl<string | null> | string | null;
  price: FormControl<number | null> | number | null;
  vendor_id: FormControl<number | null> | number | null;
  vendor_name: FormControl<string | null> | string | null;
  vat_type_id: FormControl<number | null> | number | null;
  vat_type_name: FormControl<string | null> | string | null;
  vat_percent: FormControl<number | null> | number | null;
  item_note : FormControl<string | null> | string | null;
  selected_item:
		| FormControl<InventoryMasterInventoryItemViewModel | null>
		| InventoryMasterInventoryItemViewModel
		| null;
  selected_vendor_item:  
    | FormControl<IVendor | null>
    | IVendor
    | null;
  is_reload: FormControl<boolean | null>| boolean | null;

}

export class PurchaseRequestItemForm implements IPurchaseRequestItemForm {

	id = new FormControl<number | null>(null);
	item_id = new FormControl<number | null>(null);
  item_name = new FormControl<string | null>(null);
  inventory_type_id = new FormControl<number | null>(null);
  inventory_type_name = new FormControl<string | null>(null);
  unit_id = new FormControl<number | null>(null);
  unit_name = new FormControl<string | null>(null);
  price = new FormControl<number | null>(null);
  vendor_id = new FormControl<number | null>(null);
  vendor_name = new FormControl<string | null>(null);
  vat_type_id = new FormControl<number | null>(null);
  vat_type_name = new FormControl<string | null>(null);
  vat_percent = new FormControl<number | null>(null, [Validators.min(0), Validators.max(100)]);
  item_note = new FormControl<string | null>(null);
  selected_item = new FormControl<InventoryMasterInventoryItemViewModel | null>(null);
  selected_vendor_item = new FormControl<IVendor | null>(null);
	required_qty = new FormControl<number | null>(null);
  is_reload = new FormControl<boolean | null>(false);
}



export class PurchaseRequestItemFormModel {
  id: number;
  item_id: number;
  item_name: string;
  inventory_type_id : number;
  inventory_type_name: string;
  unit_id : number;
  unit_name: string;
  price: number;
  vendor_id: number;
  vendor_name: string;
  vat_type_id: number;
  vat_type_name: string;
  vat_percent: number;
  item_note: string;
  required_qty: number;
  selected_item: InventoryMasterInventoryItemViewModel;
  selected_vendor_item: IVendor;

  static mapFromViewModel(viewData: InventoryPurchaseRequestItemListViewModel): PurchaseRequestItemFormModel {
    const formData = new PurchaseRequestItemFormModel();
    formData.selected_item = viewData?.inventory_item_info ?? null;
    formData.selected_vendor_item = viewData?.vendor ?? null;
    formData.id = viewData?.id;
    formData.item_name = viewData?.inventory_item_info?.item_name ?? viewData?.inventory_item_name ?? null;
    formData.item_id = viewData?.inventory_item_info?.id ?? null;
    formData.vendor_id = viewData?.vendor?.id ?? null;
    formData.vendor_name = viewData?.vendor?.vendor_name ?? viewData?.vendor_name ?? null;
    formData.vat_type_id = viewData?.vendor?.vat_type?.id ?? viewData?.vat_type?.id ?? null;
    formData.vat_type_name = viewData?.vendor?.vat_type?.name ?? viewData?.vat_type?.name ?? null;
    formData.price = viewData?.unit_price ?? null;
    formData.item_note = viewData?.note;
    formData.unit_id = viewData?.inventory_item_info?.dispensing_unit?.id ?? viewData?.unit_du?.id ?? null;
    formData.unit_name = viewData?.inventory_item_info?.dispensing_unit?.unit_english ?? viewData?.unit_du?.unit_english ?? null;
    formData.required_qty = viewData?.required_qty;
    formData.inventory_type_id = viewData?.inventory_item_info?.inventory_type?.id ?? viewData?.inventory_type?.id ?? null;
    formData.inventory_type_name = viewData?.inventory_item_info?.inventory_type?.name ?? viewData?.inventory_type?.name ?? null;
    formData.vat_percent = viewData?.vat_charges ?? null;
    return formData;
  }
}


