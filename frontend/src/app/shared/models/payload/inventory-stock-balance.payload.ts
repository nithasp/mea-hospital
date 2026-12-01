import { InventoryStockLevelEnum } from "@shared/enums/stock-level.enum";
import { InventoryStockBalanceFormModel, ManualStockDetailsFormModel, MPRStockDetailFormModel } from "../forms/inventory-stock-balance.form";

export class InventoryStockBalancePayload {
	id?: number;
	is_active: number;
  location: string;
  stock_overview: number;
  stock_level: number;
  min_stock_level: number;
  max_stock_level: number;
  reorder_stock_level: number;
  latest_no_of_days: number;
  extra_code: number;
  max_code: number;
  inventory_item_id: number;
  inventory_type: number;

	static mapFromFormModel(formData: InventoryStockBalanceFormModel): InventoryStockBalancePayload {
		const payload = new InventoryStockBalancePayload();

		if (formData.id) payload.id = formData.id;
    payload.inventory_item_id = formData.inventory_item_id;
		payload.is_active = Number(formData.is_active);
    payload.inventory_item_id = formData.inventory_item_id;
    payload.location = formData.location;
    payload.stock_level = formData.stock_level_id;
    if(formData.stock_level_name === InventoryStockLevelEnum.MANUAL){
      const stockLevelDetails = formData.stock_level_details as ManualStockDetailsFormModel;
      payload.min_stock_level = stockLevelDetails.minimum_stock_level ?? null;
      payload.max_stock_level = stockLevelDetails.maximum_stock_level ?? null;
      payload.reorder_stock_level = stockLevelDetails.reorder_level ?? null;
    }
    else{
      const stockLevelDetails = formData.stock_level_details as MPRStockDetailFormModel;
      payload.latest_no_of_days = stockLevelDetails.no_of_days ?? null;
      payload.extra_code = stockLevelDetails.extra_code ?? null;
      payload.max_code = stockLevelDetails.max_code ?? null;
    }


		return payload;
	}
}
