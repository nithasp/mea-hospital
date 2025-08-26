import { InventoryPurchaseRequestFormModel, PurchaseRequestItemFormModel } from "../forms/inventory-purchase-request.form";

export class InventoryPurchaseRequestPayload {
	id?: number;
	is_active: number;
  stock_id: number;
  pr_type_id: number;
  budget_type: string;
  budget_sub_type: string;
  document: number;
  priority: number;
  pr_note: string;
  cancel_note: string;
  item_freshness_id: number;
  items_list: InventoryPurchaseRequestItemListPayload[];

	static mapFromFormModel(formData: InventoryPurchaseRequestFormModel): InventoryPurchaseRequestPayload {
		const payload = new InventoryPurchaseRequestPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
    payload.stock_id = formData?.stock_id;
    payload.pr_type_id = formData?.pr_type;
    payload.budget_sub_type = formData?.budget_sub_type;
    payload.budget_type = formData?.budget_type;
    payload.priority = formData?.priority;
    payload.pr_note = formData?.pr_note;
    payload.document = formData?.pr_document;
    payload.item_freshness_id = formData?.items_type
    payload.items_list = formData?.purchase_request_item.map(item => InventoryPurchaseRequestItemListPayload.mapFromFormModel(item));

		return payload;
	}
}


export class InventoryPurchaseRequestItemListPayload {
  id: number;
  inventory_item_id: number;
  inventory_type: number;
  required_qty: number;
  note: string;
  vendor_id: number;
  inventory_item_name: string;
  unit_du_id: number;
  unit_price: number;
  vendor_name: string;
  vat_type_id: number;
  vat_charges: number;

  static mapFromFormModel(formData: PurchaseRequestItemFormModel){

    const payload = new InventoryPurchaseRequestItemListPayload();
    if (formData.id) payload.id = formData.id;
    payload.inventory_item_id = formData?.item_id;
    payload.inventory_type = formData?.inventory_type_id;
    payload.required_qty = formData?.required_qty;
    payload.note = formData?.item_note;
    payload.vendor_id = formData?.vendor_id;
    payload.inventory_item_name = formData?.item_name;
    payload.unit_du_id = formData?.unit_id;
    payload.unit_price = formData?.price;
    payload.vendor_name = formData?.vendor_name;
    payload.vat_type_id = formData?.vat_type_id;
    payload.vat_charges = formData?.vat_percent;

    return payload;
  }
}
