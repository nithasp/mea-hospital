import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryPOReceiveViewModel, InventoryPOReceivedItemViewModel, InventoryPOReceivingItemViewModel, InventoryReceiveItemViewModel } from "../view/inventory-po-receive.view";

import { mfdDateValidator, } from "./inventory-manual-dispatch.form";
import { batchInfoExpDateValidator } from "./inventory-manual-receive.form";
import { InventoryMasterInventoryItemViewModel } from "../view/inventory-master-inventory-item.view";
import { init } from "echarts";

interface IInventoryPOReceiveForm {
	po_id: FormControl<number | null> | number | null;
  receive_type: FormControl<number | null> | number | null;
  receive_note:FormControl<string | null> | string | null;
	receive_items: FormArray<FormGroup<InventoryPOReceiveItemForm>> | InventoryPOReceiveItemForm[] | InventoryReceiveItemViewModel[] | null;
  wrong_inv: FormControl<number | null> | number | null;
  invoice_no: FormControl<string | null> | string | null;
	}

export class InventoryPOReceiveForm implements IInventoryPOReceiveForm {
	po_id = new FormControl<number | null>(null);
  receive_type = new  FormControl<number | null>(0);
  receive_note = new FormControl<string | null>(null);
	receive_items = new FormArray<FormGroup<InventoryPOReceiveItemForm>>([], batchInfoExpDateValidator());
	wrong_inv = new FormControl<number | null>(0);
  invoice_no = new FormControl<string | null>(null);

	constructor() {
		// this.stock_manual_receive_items.updateValueAndValidity();
		this.receive_items.controls.forEach(control => {
			const batchControl = control.get("batch_info");
			const expDateControl = control.get("exp_date");

			// Re-validate `exp_date` immediately if `batch_info` changes
			batchControl?.valueChanges.subscribe(() => {
				expDateControl?.updateValueAndValidity();
				this.receive_items.updateValueAndValidity();
			});

			// Re-validate `stock_manual_receive_items` if `exp_date` changes
			expDateControl?.valueChanges.subscribe(() => {
				expDateControl?.updateValueAndValidity();
				this.receive_items.updateValueAndValidity();
			});
		});
	}
}

export class InventoryPOReceiveFormFormModel {
  po_id: number;
  receive_type: number;
  receive_note: string;
  receive_items: InventoryReceiveItemViewModel[];
  wrong_inv:number;
  invoice_no: string;

	static mapFromViewModel(viewData: InventoryPOReceivedItemViewModel): InventoryPOReceiveFormFormModel {
		const formData = new InventoryPOReceiveFormFormModel();
    formData.po_id = viewData?.po_id ?? 0;
    formData.receive_type = viewData?.receive_type?.id ?? 0;
    formData.receive_items = viewData?.receive_items?.map(item => InventoryReceiveItemViewModel.mapFromHttpModel(item as any)) ?? [];
    formData.wrong_inv = viewData?.wrong_inv ?? 0;
    formData.invoice_no = viewData?.invoice_no ?? '';
		return formData;
	}
}


interface IInventoryPOReceiveItemForm {
  inventory_item_info: 
  FormControl<InventoryMasterInventoryItemViewModel | null>
  | InventoryMasterInventoryItemViewModel
  | null;
	receive_qty: FormControl<number | null> | number | null;
	batch_info: FormControl<string | null> | string | null;
	mfd_date: FormControl<string | null> | string | null;
	exp_date: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	is_free_item:FormControl<number | null> | string | null;
  free_item_type:FormControl<string | null> | string | null;
  sku_qty:FormControl<number | null> | string | null;
  du_qty:FormControl<number | null> | string | null;
  sku_unit:FormControl<number | null> | string | null;
  du_unit:FormControl<number | null> | string | null;
  unit_price:FormControl<number | null> | string | null; 
  erp_pr_no: FormControl<string | null> | string | null;
  assert_no: FormControl<string | null> | string | null;
  part_no: FormControl<string | null> | string | null;
  du_unit_price: FormControl<number | null> | string | null;
  ref_price: FormControl<number | null> | string | null;
  sku_unit_price: FormControl<number | null> | string | null;
  sku_price: FormControl<number | null> | string | null;
  discount_rate: FormControl<number | null> | string | null;
  net_total: FormControl<number | null> | string | null;
}


export class InventoryPOReceiveItemForm implements IInventoryPOReceiveItemForm {
  po_item_id = new FormControl<number | null>(0);
	inventory_item_info = new FormControl<InventoryMasterInventoryItemViewModel | null>(null);
	receive_qty = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
	mfd_date = new FormControl<string | null>(null);
	exp_date = new FormControl<string | null>(null, [Validators.required]);
  batch_info = new FormControl<string | null>(null, [Validators.required]);
	is_free_item = new FormControl<number | null>(null);
  free_item_type = new FormControl<string | null>(null);
  sku_qty = new FormControl<number | null>(null);
  du_qty = new FormControl<number | null>(null);
  sku_unit = new FormControl<number | null>(null);
  du_unit = new FormControl<number | null>(null);
  unit_price = new FormControl<number | null>(null);
  erp_pr_no = new FormControl<string | null> (null);
  assert_no = new FormControl<string | null> (null);
  part_no = new FormControl<string | null> (null);
  du_unit_price = new FormControl<number | null> (null);
  ref_price = new FormControl<number | null> (null);
  sku_unit_price = new FormControl<number | null>(null);
  sku_price = new FormControl<number | null>(null);
  discount_rate = new FormControl<number | null>(null);
  net_total= new FormControl<number | null>(null);

  constructor() {
		this.mfd_date = new FormControl<string | null>(null, [mfdDateValidator(this.exp_date)]);
		this.exp_date.valueChanges.subscribe(() => {
			this.mfd_date.updateValueAndValidity();
		});
	}
}
export class InventoryPOReceiveItemFormModel {
  po_item_id:number;  
	inventory_item_info: InventoryMasterInventoryItemViewModel;
  receive_qty:number
  note:string;
  mfd_date:string;
  exp_date: string;
  batch_info: string;
  is_free_item?: number;
  free_item_type?: string;
  sku_qty:number;
  du_qty:number;
  sku_unit:number;
  du_unit:number;
  unit_price:number;
  erp_pr_no: string;
  assert_no: string;
  part_no: string;
  du_unit_price: number;
  ref_price: number;
  sku_unit_price: number;
  sku_price: number;
  discount_rate:number;
  net_total:number
  
	static mapFromViewModel(viewData: InventoryPOReceivingItemViewModel): InventoryPOReceiveItemFormModel {
		const formData = new InventoryPOReceiveItemFormModel();
    //console.log("formViewData", viewData);
    formData.inventory_item_info = viewData?.inventory_item_info ?? null;
    formData.po_item_id = viewData?.id ?? 0;
    formData.receive_qty = viewData?.du_qty;
    formData.sku_qty = viewData?.sku_qty;
    formData.du_qty = viewData?.du_qty;
    formData.sku_unit = viewData?.sku_unit?.id;
    formData.du_unit = viewData?.du_unit?.id;
    formData.unit_price = Number((viewData?.inventory_item_info?.standard_price / viewData?.du_qty).toFixed(2));
    formData.erp_pr_no = viewData?.erp_pr_no;
    formData.assert_no = viewData?.assert_no;
    formData.part_no = viewData?.part_no;
    formData.du_unit_price = viewData?.du_unit_price;
    formData.ref_price = viewData?.ref_price;
    formData.sku_unit_price = viewData?.sku_unit_price;
    formData.sku_price = viewData?.sku_price;
    formData.discount_rate = viewData?.discount_rate;
    formData.net_total = viewData?.net_total;
    return formData;
	}
}
