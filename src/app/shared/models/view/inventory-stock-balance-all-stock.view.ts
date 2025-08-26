import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryStockBalanceAllStock } from "../interfaces/http/IInventoryStockBalanceAllStock";
import { StockBalanceBatchNoViewModel } from "./inventory-stock-balance.view";

export class InventoryStockBalanceAllStockViewModel extends ConcurrencyRequestV2 {
	stock_name: string;
	batch_no: StockBalanceBatchNoViewModel[];
	amount: number;
	remaining_quantity: number;

	static mapFromHttpModel(httpData: IInventoryStockBalanceAllStock): InventoryStockBalanceAllStockViewModel {
		const viewData = new InventoryStockBalanceAllStockViewModel();
		viewData.stock_name = httpData.stock_name;
		viewData.batch_no = httpData?.batch_no?.map(_batchInfo => StockBalanceBatchNoViewModel.mapFromHttpModel(_batchInfo)) ?? [];
		viewData.amount = httpData.amount;
		viewData.remaining_quantity = httpData.remaining_quantity;

		return viewData;
	}
}
