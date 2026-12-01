import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterStockCategory extends IConcurrencyRequestV2 {
	stock_category_id: number;
	stock_category_name: string;
}
