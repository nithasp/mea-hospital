import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryTransferStockRequestItemsViewModel, InventoryTransferStockViewModel } from "../view/inventory-transfer-stock.view";
import { InventoryMasterInventoryItemViewModel } from "../view/inventory-master-inventory-item.view";

interface IInventoryTransferStockInForm {
	id: FormControl<number | null> | number | null;
  requested_stock: FormControl<number | null> | number | null;
  department_uuid: FormControl<string | null> | string | null;
	stock_type: FormControl<number | null> | number | null;
	request_to: FormControl<number | null> | number | null;
	priority: FormControl<number | null> | number | null;
	tr_note: FormControl<string | null> | string | null;
	transfer_request_item: FormArray<FormGroup<TransferRequestItemForm>> | TransferRequestItemForm[] | null;
}

export class InventoryTransferStockInForm implements IInventoryTransferStockInForm {
	id = new FormControl<number | null>(null);
  requested_stock = new FormControl<number | null>(null, [Validators.required]);
  department_uuid = new FormControl<string | null>(null);
	stock_type = new FormControl<number | null>(null, [Validators.required]);
	request_to = new FormControl<number | null>(null, [Validators.required]);
	priority = new FormControl<number | null>(null, [Validators.required]);
	tr_note = new FormControl<string | null>(null);
	transfer_request_item = new FormArray<FormGroup<TransferRequestItemForm>>([], [Validators.required]);
}

export class InventoryTransferStockInFormModel {
	id: number;
	requested_stock: number;
  department_uuid: string;
  stock_type: number;
	request_to: number;
  priority: number;
  tr_note: string;

	static mapFromViewModel(viewData: InventoryTransferStockViewModel): InventoryTransferStockInFormModel {
		const formData = new InventoryTransferStockInFormModel();

		formData.id = viewData.id;
		formData.requested_stock = viewData.requested_stock.id;
    formData.department_uuid = viewData.department_uuid;
    formData.stock_type = viewData.stock_type.id;
    formData.request_to = viewData.request_to.id;
    formData.priority = viewData.priority.id;
    formData.tr_note = viewData.tr_note;

		return formData;
	}
}

interface ITransferRequestItemForm {
  id: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
  remaining_qty: FormControl<number | null> | number | null;
	required_qty: FormControl<number | null> | number | null;
  request_to_remaining_qty: FormControl<number | null> | number | null;
  outstanding_tr_qty: FormControl<number | null> | number | null;
  reorder_stock_level: FormControl<number | null> | number | null;
  max_stock_level: FormControl<number | null> | number | null;
	selected_item:
		| FormControl<InventoryMasterInventoryItemViewModel | null>
		| InventoryMasterInventoryItemViewModel
		| null;
}

export class TransferRequestItemForm implements ITransferRequestItemForm {
  id = new FormControl<number | null>(null);
	item_id = new FormControl<number | null>(null, [Validators.required]);
	remaining_qty = new FormControl<number | null>(null);
  required_qty = new FormControl<number | null>(null, [Validators.required]);
  request_to_remaining_qty = new FormControl<number | null>(null);
  outstanding_tr_qty = new FormControl<number | null>(null);
  reorder_stock_level = new FormControl<number | null>(null);
  max_stock_level = new FormControl<number | null>(null);
	selected_item = new FormControl<InventoryMasterInventoryItemViewModel | null>(null);
}

export class TransferRequestItemFormModel {
  id: number;
	item_id: number;
	remaining_qty: number;
  required_qty: number;
  request_to_remaining_qty: number;
  outstanding_tr_qty: number;
  reorder_stock_level: number;
  max_stock_level: number;
	selected_item: InventoryMasterInventoryItemViewModel;

	static mapFromViewModel(viewData: InventoryTransferStockRequestItemsViewModel): TransferRequestItemFormModel {
		const formData = new TransferRequestItemFormModel();

    formData.id = viewData.id;
		formData.item_id = viewData.inventory_item_info.id;
		formData.remaining_qty = viewData.remaining_qty;
    formData.required_qty = viewData.required_qty;
    formData.request_to_remaining_qty = viewData.request_to_remaining_qty;
    formData.outstanding_tr_qty = viewData.outstanding_tr_qty;
    formData.reorder_stock_level = viewData.reorder_stock_level;
    formData.max_stock_level = viewData.max_stock_level;
    formData.selected_item = viewData.inventory_item_info;

		return formData;
	}
}
