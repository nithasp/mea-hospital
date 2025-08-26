import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { IAttachmentV2 } from "./IAttachmentV2";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";
import { IInventoryBatchNo } from "./IInventoryBatchNo";
import { IInventoryMasterApprovalCommitteeTeams } from "./IInventoryMasterApprovalCommitteeMembers";
import { IInventoryItemsSupplierData, IInventoryMasterInventoryItem, IVendor } from "./IInventoryMasterInventoryItem";
import { IInventoryMasterProject } from "./IInventoryMasterProject";
import { IInventoryMasterPurchaseType } from "./IInventoryMasterPurchaseType";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";
import { IInventoryPurchaseRequest } from "./IInventoryPurchaseRequest";

export interface IInventoryPOReceive extends IConcurrencyRequestV2 {
  po_no: string;
  budget_type: string;
  budget_sub_type: string;
  total_budget: string;
  stock_id: number;
  po_type: IEnumV2;
  po_status: IEnumV2;
  priority: IEnumV2;
  vendor: IVendor;  
  po_date: string;
  expected_date: string;
  arrived_date: string;
  days_of_delay: string;
  receive_no: string;
  receive_date: string;  
  po_note: string;
  payment_type: Array<string>;
  payment_type_data:IInventoryPrNo[]
  grand_total: string; 
  staff_details: string;
  staff_details_th: string;
  purchase_order_items: Array<IInventoryPOReceivingItem>;
  po_item_names: Array<string>;
  purchase_request_items: Array<IInventoryPOReceivePurchaseRequestItem>
  purchase_request_no:IInventoryPrNo[]

  erp_po_no: string;
  stock: IInventoryMasterStockOverview;
  document: IAttachmentV2;
  cost_center:string;
  approval_team: IInventoryMasterApprovalCommitteeTeams;
  fine_rate_per_day:number;
  purchase_type:IInventoryMasterPurchaseType;
  project:IInventoryMasterProject;
  egp_no:string;
  egp_contact_no:string;
  sub_total:number;
  discount:number;
  net_total:number;
  vat_price:number;
  net_total_rec:number;
  grand_total_rec:number;
  vat_rec:number;
  arrived_by_uuid:string;
  receive_type: IEnumV2;
  invoice_no:string;
  is_wrong_invoice:string;
  is_force_complete:string;
  complete_note:string;
  completed_by_uuid:string;
  completed_at:string;
  wrong_inv_update_by_uuid:string;
  wrong_inv_updated_at:string;
  cancelled_by_uuid:string;
  cancelled_at:string;
  cancel_note: string | null;
  purchase_order_receive_list: IInventoryPOReceivePurchaseRequestItem[];
  vat_percentage:number;
  pr_nos?: Array<string>;
  pr_notes?: Array<string>;
  free_pr_no: string | null;
  free_pr_type: IEnumV2 | null;
}

export interface IInventoryPOReceiveBase {
	complete_count: number;
	pending_count: number;
	purchase_order_responses: IInventoryPOReceive;
}

export interface IInventoryPrNo {
	id: number;
	value: string;
}


export interface IInventoryPOReceivePOItem extends IConcurrencyRequestV2{
  item_name:string;
  inventory_type: IEnumV2;
  vendor_name:string;
  note: string;
  sku_qty: number;
  du_qty: number;
  sku_unit:IEnumV2;
  du_unit: ICorpCatalogUnit;  
  vat_type: IEnumV2;
  vat_percentage:number;
  receive_fulfillment_status:IEnumV2
  free_items:string
}

export interface IInventoryPOReceivingItem extends IInventoryPOReceivePOItem {
	inventory_item_info: IInventoryMasterInventoryItem;
  inventory_item_supplier: IInventoryItemsSupplierData;
  erp_pr_no: string;
	erp_group_id: string;
	gl_id: string;
	gl_name: string;
  assert_no: string;
  part_no: string;
  net_total:number;
  ref_price:number;
  sku_unit_price:number;
  sku_price:number;
  du_unit_price:number;
  discount_rate:number;
	purchase_order: IInventoryPOReceive;
	vendor_principal_primary_contact_person: string;
	vendor_manufacturer_primary_contact_person: string;
}

export interface IInventoryPOReceivedItem extends IConcurrencyRequestV2{
  receive_no:string;
  receive_note:string;
  receive_items:Array<IInventoryReceiveItem>;
  wrong_inv?:number;
  invoice_no?:string;
  receive_type?:IEnumV2;
  po_id?:number;
}

export interface IInventoryReceiveItem extends IConcurrencyRequestV2{
  stock:IInventoryMasterStockOverview;
  inventory_item_info: IInventoryMasterInventoryItem;
  inventory_type: IEnumV2;
  receive_qty:number;
  batch_info: IInventoryBatchNo;
  mfd_date:string;
  exp_date:string;
  sku_qty:number;
  du_qty:number;
  sku_unit:number;
  du_unit:number;
  unit_price:number;
  net_total:number;
  ref_price:number;
  sku_unit_price:number;
  sku_price:number;
  du_unit_price:number;
  discount_rate:number;
  vat_percentage:number;
  is_free_item:boolean;
  free_item_type:string;
  location: string;
  movement_category:string;
  quantity:number;
  po_item_id?:number;
  note?:string;
}

export interface IInventoryPOReceivePurchaseRequestItem{
  id:number;
  purchase_request:IInventoryPurchaseRequest
}

export interface IInventoryPoReceiveWrongInPayload{
  id:number;
  pr_no:string;
  pr_type: string;
  receive_type_id:number;
  invoice_no:number;
  is_wrong_invoice:boolean;
  wrong_inv_updated_by: string;
  wrong_inv_update_by_uuid?: string;
  wrong_inv_updated_at:string;
  po_prefix_type: string;
	stock_id: number;
	budget_type: string;
	budget_sub_type: string;
	total_budget: string;
	purchase_type_id: number;
	po_type_id: number;
  po_status_id: number;
	project_id: number;
	priority_id: number;
  vendor:IVendor;
	vendor_id: number;
	expected_date: string;
	po_note: string;
	egp_no: string;
	egp_contact_no: string;
  approval_team: IInventoryMasterApprovalCommitteeTeams;
	approval_team_id: number;
  document: IAttachmentV2;
	document_id: number | null;
	created_by: string;
	erp_po_no: string;
	cost_center: string;
	fine_rate_per_day: number;
	sub_total: number;
	discount: number;
	net_total: number;
	grand_total: number;
	vat_price: number;
	net_total_rec: number;
	grand_total_rec: number;
	vat_rec: number;
	purchase_request_reqs: number[];
  purchase_order_receive_list?: Array<IInventoryPOReceivingItem>;
	items_list: IInventoryPoReceiveWrongInItemListPayload[];
}

export interface IInventoryPoReceiveWrongInItemListPayload{
  id: number,
  inventory_item_info: IInventoryMasterInventoryItem;
  inventory_type: IEnumV2;
  inventory_item_info_id: number;
  inventory_type_id: number;
  vendor_name: string;
  item_freshness: number;
  note: string;
  erp_group_id: string;
  gl_id: string;
  sku_qty: number;
  du_qty: number;
  sku_unit: number;
  du_unit: number;
  vat_type_id: number;
  vat_percentage: number;
  receive_fulfillment_status_id:number;
  erp_pr_no: string;
  assert_no: string;
  part_no: string;
  du_unit_price: number;
  ref_price: number;
  sku_unit_price: number;
  sku_price: number;
  discount_rate: number;
  net_total: number;
  free_items: IInventoryPoReceiveWrongInItemListFreeItemPayload[];
}

export interface IInventoryPoReceiveWrongInItemListFreeItemPayload{
  id: number,
	inventory_item_info_id: number;
	free_inventory_item_info_id: number;
	inventory_type_id: number;
	erp_group_id: string;
	gl_id: string;
	sku_qty: number;
	du_qty: number;
	sku_unit: number;
	du_unit: number;
	bill_type_id: number;
}
