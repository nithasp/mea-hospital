import { formatDate } from "@shared/functions";
import { InventoryPOReceiveFormFormModel } from "../forms/inventory-po-receive.form";
import { InventoryReceiveItemViewModel } from "../view/inventory-po-receive.view";

export class InventoryPOReceivePayload {
  receive_note?:string
  receive_items:Array<
    {
      po_item_id: number,
      inventory_item_info: number,
      receive_qty: number,
      batch_info: string
      mfd_date: string | null,
      exp_date: string
      note: string
      is_free_item: boolean,
      free_item_type: number,
      sku_qty: number,
      du_qty: number,
      sku_unit: number,
      du_unit: number,
      unit_price: number,
      erp_pr_no: string,
      assert_no: string,
      part_no: string,
      du_unit_price: number,
      ref_price: number,
      sku_unit_price: number,
      sku_price: number,
      discount_rate:number,
      net_total:number
    }
  >;
  wrong_inv?:number;
  invoice_no?:string;
  receive_type?:number;
  po_id?:number;

	static mapFromFormModel(formData: InventoryPOReceiveFormFormModel): InventoryPOReceivePayload {
		const payload = new InventoryPOReceivePayload();
    payload.receive_note = formData?.receive_note;
    payload.receive_type = formData?.receive_type;
    payload.receive_items = (formData.receive_items as Array<any>).map(item => ({
      po_item_id: item.po_item_id,
      inventory_item_info: item.inventory_item_info?.id,
			receive_qty: item.receive_qty,
			batch_info: item.batch_info,
			mfd_date: item.mfd_date ? formatDate(item.mfd_date, "DD-MM-YYYY") : null,
			exp_date: formatDate(item.exp_date, "DD-MM-YYYY"),
      note: item.note || "",
      is_free_item: item?.is_free_item === 1 ? true: false,
      free_item_type: item?.free_item_type ?? null,
      sku_qty: item?.sku_qty,
      du_qty: item?.du_qty,
      sku_unit: item?.sku_unit,
      du_unit: item?.du_unit,
      unit_price: item?.unit_price,
      erp_pr_no: item?.erp_pr_no,
      assert_no: item?.assert_no,
      part_no: item?.part_no,
      du_unit_price: item?.du_unit_price,
      ref_price: item?.ref_price,
      sku_unit_price: item?.sku_unit_price,
      sku_price: item?.sku_price,
      discount_rate:item?.discount_rate,
      net_total:item?.net_total,
		}));
    payload.invoice_no = formData?.invoice_no;
    payload.wrong_inv = formData?.wrong_inv ? 1 : 0;
		return payload;
	}
}
