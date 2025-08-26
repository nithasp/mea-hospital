import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { InventoryAdjustStockViewModel } from "../view/inventory-adjust-stock.view";
import { NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";

interface IInventoryAdjustStockForm {
  adjust_note: FormControl<string | null> | string | null;
  inventory_item_info: FormControl<number | null> | number | null;
  stock_id: FormControl<number | null> | number | null;
  id: FormControl<number | null> | number | null;
  actual_qty: FormControl<number | null> | number | null;
  is_batch: FormControl<boolean | null> | boolean | null;
  is_active: FormControl<number | null> | number | null;
  batch_list : FormArray<FormGroup<InventoryAdjustBatchForm>> | []
  remaining_qty: FormControl<number | null> | number | null;
}

export class InventoryAdjustStockForm implements IInventoryAdjustStockForm {
  adjust_note = new FormControl<string | null>(null);
  id = new FormControl<number | null>(null);
  inventory_item_info = new FormControl<number | null>(null);
  stock_id = new FormControl<number | null>(null);
  actual_qty = new FormControl<number | null>(null,[Validators.required,Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP),  Validators.min(0)]);
  is_batch = new FormControl<boolean | null>(null);
  is_active = new FormControl<number | null>(1);
  batch_list = new FormArray<FormGroup<InventoryAdjustBatchForm>>([]);
  remaining_qty = new FormControl<number | null>(null);
}

export class InventoryAdjustStockFormModel {
  adjust_note: string;
  id: number;
  actual_qty: number;
  is_batch: number;
  is_active: number;

  static mapFromViewModel(viewData: InventoryAdjustStockViewModel): InventoryAdjustStockFormModel {
    const formData = new InventoryAdjustStockFormModel();
    formData.id = viewData.id;
    formData.actual_qty = viewData.actual_qty;
    formData.is_batch = viewData.is_batch_level;
    formData.is_active = viewData.is_active;


    return formData;
  }
}

interface IInventoryAdjustBatchForm {
  batch_no: FormControl<string | null> | string | null;
  actual_qty: FormControl<number | null> | number | null;
  exp_date : FormControl<string | null> | string | null;
  // remaining_qty?: FormControl<string | null> | string | null;
}

export class InventoryAdjustBatchForm implements IInventoryAdjustBatchForm {
  batch_no = new FormControl<string | null>(null, [Validators.required]);
  actual_qty = new FormControl<number | null>(null, [Validators.required,Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP),  Validators.min(0)]);
  exp_date = new FormControl<string | null>(null);
  remaining_qty =  new FormControl<string | null>(null);
  isNewBatch =  new FormControl<boolean | null>(null);
}

interface IAdjustStockRequestList {
  adjust_stock_request_list:  FormArray<FormGroup<InventoryAdjustStockForm>>
}

export class AdjustStockRequestList implements IAdjustStockRequestList {
  adjust_stock_request_list = new FormArray<FormGroup<InventoryAdjustStockForm>>([])
}