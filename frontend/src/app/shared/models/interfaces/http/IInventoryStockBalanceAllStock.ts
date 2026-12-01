import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IStockBatchNo } from "./IInventoryStockBalance";

export interface IInventoryStockBalanceAllStock extends IConcurrencyRequestV2 {
	stock_name: string;
	batch_no: IStockBatchNo[];
	amount: number;
	remaining_quantity: number;
}
