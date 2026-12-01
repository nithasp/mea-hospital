import { IVendor } from "./IInventoryMasterInventoryItem";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";
import { IPurchaseRequestItem } from "./IInventoryPurchaseRequest";

export interface IGroupPr {
	pr_details: IPrDetail[];
	existing_items: IExistingItem[];
	new_items: IPurchaseRequestItem[];
}

export interface IPrDetail {
  id: number;
	pr_number: string;
	pr_type: string;
	stock: string;
	cost_center: string | null;
	pr_note: string | null;
	budget_type: string;
	budget_sub_type: string | null;
	total_budget: number | null;
	remaining_budget: number | null;
	purchase_type: string;
	po_type: string;
	project: string | null;
	created_by: string;
	priority: string;
  stock_details: IInventoryMasterStockOverview;
}

export interface IExistingItem {
	vendor: IVendor | null;
	items: IPurchaseRequestItem[];
	po_pr_details: IPrDetail[];
}
