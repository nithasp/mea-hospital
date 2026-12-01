import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IAttachmentV2 } from "./IAttachmentV2";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";
import { IInventoryItemsSupplierData, IInventoryMasterInventoryItem, IVendor } from "./IInventoryMasterInventoryItem";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";

export interface IInventoryPurchaseRequest extends IConcurrencyRequestV2 {
	pr_no: string;
	pr_type: IEnumV2;
	budget_type: string;
	budget_sub_type: string;
  cancel_note: string;
	pr_status: IEnumV2;
	priority: IEnumV2;
	item_freshness: IEnumV2;
	inventory_types: IEnumV2[];
	pr_note: string;
	document: IAttachmentV2;
	stock: IInventoryMasterStockOverview;
	purchase_request_items: IPurchaseRequestItem[];
  po_no: string;
}

export interface IPurchaseRequestItem extends IConcurrencyRequestV2 {
	inventory_item_info: IInventoryMasterInventoryItem;
	required_qty: number;
	inventory_item_name: string;
	unit_du: ICorpCatalogUnit;
	unit_price: number;
	vendor_name: string;
	vat_charges: number;
	vat_type: IEnumV2;
  vendor: IVendor;
  inventory_type: IEnumV2;
  note: string;
  inventory_item_id: string;
  vendor_id: string;
  inventory_item_supplier: IInventoryItemsSupplierData | null;
}
