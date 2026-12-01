import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumData } from "./IEnumData";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";
import { IPurchaseRequestItem } from "./IInventoryPurchaseRequest";

export interface IIncomingPr extends IConcurrencyRequestV2 {
	pr_no: string;
	stock: IInventoryMasterStockOverview;
	pr_type: IEnumData;
	budget_type: string;
	budget_sub_type: string;
	document: any;
	pr_status: IEnumData;
	priority: IEnumData;
	pr_note: string;
	cancel_note: string | null;
	item_freshness: IEnumData;
	purchase_request_items: IPurchaseRequestItem[];
	inventory_types: IEnumData[];
	po_no: string | null;
	po_no_list: any[];
}
