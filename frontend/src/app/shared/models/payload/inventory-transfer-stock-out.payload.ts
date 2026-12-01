import { FormGroup } from "@angular/forms";
import { InventoryTransferStockOutForm } from "../forms/inventory-transfer-stock-out.form";
import { InventoryTransferStockRequestItemsViewModel } from "../view/inventory-transfer-stock.view";

export class InventoryTransferStockOutPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: FormGroup<InventoryTransferStockOutForm>['value']): InventoryTransferStockOutPayload {
		const payload = new InventoryTransferStockOutPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}



export class InventoryDispatchPayload {
  tr_id: number;
  dispatch_note: string | null;
  dispatch_item_requests: InventoryDispatchItemPayload[];


  static mapFromData(formData: any[], selectedId: number[],viewData: InventoryTransferStockRequestItemsViewModel[], trId: number){
    const payload = new InventoryDispatchPayload();
    payload.tr_id = trId;
    payload.dispatch_item_requests = viewData?.map((item, index) => InventoryDispatchItemPayload.mapFromData(formData[index], selectedId, item))
    return payload;
  }

}


export class InventoryDispatchItemPayload {
  tr_item_id: number;
  dispatch_qty: number;
  batch_nos: string[];
  is_dispatched: number;

  static mapFromData(formData: any ,selectedId: number[],viewData: InventoryTransferStockRequestItemsViewModel){
    const payload = new InventoryDispatchItemPayload();
    payload.tr_item_id = viewData.id;
    payload.batch_nos = formData?.batchName?.map((item: any) => item.value);
    payload.dispatch_qty = Number(formData?.quantity);
    payload.is_dispatched = selectedId.includes(viewData?.id) ? 1 : 0;
    return payload;
  }
}
