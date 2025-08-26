import { IBatchInfo, IInventoryBatchNo } from "../interfaces/http/IInventoryBatchNo";

export class InventoryMasterBatchNoViewModel {
	id: number;
  batch_info: IBatchInfo;
	remaining_item_qty: number;
	mfd_date: string;
	exp_date: string;
  dispatch_qty: number;
  stock_detail: number;
  inventory_item_info: number;
  inventory_type: number;
  is_selected: number;
  batch_dispatch_quantity?:number

	static mapFromHttpModel(httpData: IInventoryBatchNo): InventoryMasterBatchNoViewModel {
		const viewData: InventoryMasterBatchNoViewModel = new InventoryMasterBatchNoViewModel();

		viewData.id = httpData?.id;
    viewData.batch_info = httpData?.batch_info;
		viewData.remaining_item_qty = httpData?.remaining_item_qty;
		viewData.mfd_date = httpData?.mfd_date;
		viewData.exp_date = httpData?.exp_date;
    viewData.dispatch_qty = httpData?.dispatch_qty;
    viewData.stock_detail = httpData?.stock_detail;
    viewData.inventory_item_info = httpData?.inventory_item_info;
    viewData.inventory_type = httpData?.inventory_type;
    viewData.is_selected = httpData?.is_selected;
    viewData.batch_dispatch_quantity = httpData?.batch_dispatch_quantity;

		return viewData;
	}
}
