import {InventoryStockBalancePrepackStickerItem, InventoryStockBalancePrepackStickerFormModel } from "../forms/inventory-stock-balance.form";

export class InventoryStockBalancePrepackStickerPayload {
	inventory_item_id: number | null;
  expire_count: number;
	lang: string;
  items: Array<InventoryStockBalancePrepackStickerItem> |any = []; 

	static mapFromFormModel(formData: InventoryStockBalancePrepackStickerFormModel): InventoryStockBalancePrepackStickerPayload {
		const payload = new InventoryStockBalancePrepackStickerPayload();
    payload.inventory_item_id = formData.inventory_item_id;
		payload.expire_count = Number(formData.expire_count);   
    payload.lang = formData.lang_code;
    payload.items = formData.items ?? [];
    return payload;
	}
}
