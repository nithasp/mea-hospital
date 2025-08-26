import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
	IInventoryPOReceivePOItem,
	IInventoryPOReceivePurchaseRequestItem,
	IInventoryPoReceiveWrongInItemListFreeItemPayload,
	IInventoryPoReceiveWrongInItemListPayload,
	IInventoryPoReceiveWrongInPayload
} from "../interfaces/http/IInventoryPOReceive";
import { IPurchaseRequestItem } from "../interfaces/http/IInventoryPurchaseRequest";
import { IEnumV2 } from "../interfaces/base/IEnumV2";
import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";
import { IInventoryMasterApprovalCommitteeTeams } from "../interfaces/http/IInventoryMasterApprovalCommitteeMembers";
import { IVendor } from "../interfaces/http/IInventoryMasterInventoryItem";
import { IInventoryMasterProject } from "../interfaces/http/IInventoryMasterProject";
import { IInventoryMasterPurchaseType } from "../interfaces/http/IInventoryMasterPurchaseType";
import { IInventoryMasterStockOverview } from "../interfaces/http/IInventoryMasterStockOverview";
import {
	IInventoryPOReceive,
	IInventoryPOReceiveBase,
	IInventoryPOReceivedItem,
	IInventoryPOReceivingItem,
	IInventoryPrNo,
	IInventoryReceiveItem
} from "../interfaces/http/IInventoryPOReceive";
import { IInventoryPurchaseRequest } from "../interfaces/http/IInventoryPurchaseRequest";

import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterBatchNoViewModel } from "./inventory-master-batch-no.view";
import { InventoryMasterInventoryItemViewModel } from "./inventory-master-inventory-item.view";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { IBatchInfo, IInventoryBatchNo } from "../interfaces/http/IInventoryBatchNo";
import { ICorpCatalogUnit } from "../interfaces/http/ICorpCatalogUnit";
import { InventoryItemSupplierViewModel } from "./inventory-purchase-request.view";

export class InventoryPOReceiveViewModel extends ConcurrencyRequestV2 {
	po_no: string;
	budget_type: string;
	budget_sub_type: string;
	total_budget: number;
	stock_id: number;
	po_type: EnumV2ViewModel;
	po_status: EnumV2ViewModel;
	priority: EnumV2ViewModel;
	vendor: IVendor;
	po_date: string;
	expected_date: string;
	arrived_date: string;
	days_of_delay: string;
	receive_no: string;
	receive_date: string;
	po_note: string;
	payment_type: Array<string>;
	payment_type_data: Array<IInventoryPrNo>;
	grand_total: string;
	staff_details: string;
	staff_details_th: string;
	purchase_order_items: Array<InventoryPOReceivingItemViewModel>;
	po_item_names: Array<string>;
	purchase_request_items: IInventoryPOReceivePurchaseRequestItem[];
	purchase_request_no: Array<IInventoryPrNo>;

	erp_po_no: string;
	stock: IInventoryMasterStockOverview;
	document: IAttachmentV2;
	approval_team: IInventoryMasterApprovalCommitteeTeams;
	cost_center: string;
	fine_rate_per_day: number;
	purchase_type: IInventoryMasterPurchaseType;
	project: IInventoryMasterProject;
	egp_no: string;
	egp_contact_no: string;
	sub_total: number;
	discount: number;
	net_total: number;
	vat_price: number;
	net_total_rec: number;
	grand_total_rec: number;
	vat_rec: number;
	arrived_by_uuid: string;
	receive_type: EnumV2ViewModel;
	invoice_no: string;
	is_wrong_invoice: string | boolean;
	is_force_complete: string;
	complete_note: string;
	completed_by_uuid: string;
	completed_at: string;
	wrong_inv_update_by_uuid: string;
	wrong_inv_updated_at: string;
	cancelled_by_uuid: string | null;
	cancelled_at: string | null;
	cancel_note: string | null;
	purchase_order_receive_list: Array<InventoryPOReceivedItemViewModel>;
	vat_percentage: number;
	pr_nos?: Array<string>;
	pr_notes?: Array<string>;
	free_pr_no: string | null;
	free_pr_type: EnumV2ViewModel | null;

	static mapFromHttpModel(httpData: IInventoryPOReceive): InventoryPOReceiveViewModel {
		const viewData = new InventoryPOReceiveViewModel();

		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;

		viewData.po_no = httpData?.po_no;
		viewData.budget_type = httpData?.budget_type;
		viewData.budget_sub_type = httpData?.budget_sub_type;
		viewData.total_budget = Number(httpData?.total_budget ?? 0);
		viewData.stock_id = httpData?.stock_id;
		viewData.po_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.po_type ?? {});
		viewData.po_status = EnumV2ViewModel?.mapFromHttpModel(httpData?.po_status ?? {});
		viewData.priority = EnumV2ViewModel?.mapFromHttpModel(httpData.priority ?? {});
		viewData.vendor = httpData?.vendor;
		viewData.po_date = httpData?.po_date ? formatLocalDateTime(httpData?.po_date, "DD-MM-YYYY") : "";
		viewData.expected_date = httpData?.expected_date ? formatLocalDateTime(httpData?.expected_date, "DD-MM-YYYY") : "";
		viewData.arrived_date = httpData?.arrived_date ? formatLocalDateTime(httpData?.arrived_date, "DD-MM-YYYY") : "";
		viewData.receive_no = httpData?.receive_no;
		viewData.receive_date = httpData?.receive_date ? formatLocalDateTime(httpData?.receive_date, "DD-MM-YYYY") : "";
		viewData.po_note = httpData?.po_note;
		viewData.payment_type = httpData?.payment_type ?? [];
		viewData.payment_type_data = httpData?.payment_type
			? httpData.payment_type.map((item, index) => {
					return { id: index + 1, value: item };
			  }) ?? []
			: [];
		viewData.days_of_delay = httpData?.days_of_delay;
		viewData.grand_total = httpData?.grand_total;
		viewData.staff_details = httpData?.staff_details;
		viewData.staff_details_th = httpData?.staff_details_th;
		viewData.purchase_order_items =
			httpData?.purchase_order_items?.map(item => InventoryPOReceivingItemViewModel.mapFromHttpModel(item)) ?? [];
		viewData.purchase_request_items = httpData?.purchase_request_items ?? [];
		viewData.po_item_names =
			httpData?.purchase_order_items?.map(item => {
				return `${item?.item_name} x ${item?.du_qty}`;
			}) ?? [];
		viewData.pr_nos =
			httpData?.purchase_request_items?.map(item => {
				return `${item.purchase_request?.pr_no}`;
			}) ?? [];
		viewData.pr_notes =
			httpData?.purchase_request_items?.map(item => {
				return `${item.purchase_request?.pr_note}`;
			}) ?? [];
		viewData.purchase_request_no =
			httpData?.purchase_request_items?.map(item => {
				return { id: item?.purchase_request?.id, value: item.purchase_request?.pr_no };
			}) ?? [];

		viewData.erp_po_no = httpData?.erp_po_no;
		viewData.stock = httpData?.stock;
		viewData.approval_team = httpData?.approval_team;
		viewData.document = httpData?.document;
		viewData.cost_center = httpData?.cost_center;
		viewData.fine_rate_per_day = httpData?.fine_rate_per_day;
		viewData.purchase_type = httpData?.purchase_type;
		viewData.project = httpData?.project;
		viewData.egp_no = httpData?.egp_no;
		viewData.egp_contact_no = httpData?.egp_contact_no;
		viewData.sub_total = httpData?.sub_total;
		viewData.discount = httpData?.discount;
		viewData.net_total = httpData?.net_total;
		viewData.vat_price = httpData?.vat_price;
		viewData.net_total_rec = httpData?.net_total_rec;
		viewData.grand_total_rec = httpData?.grand_total_rec;
		viewData.vat_rec = httpData?.vat_rec;
		viewData.arrived_by_uuid = httpData?.arrived_by_uuid;
		viewData.receive_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.receive_type ?? {});
		viewData.invoice_no = httpData?.invoice_no;
		viewData.is_wrong_invoice = httpData?.is_wrong_invoice;
		viewData.is_force_complete = httpData?.is_force_complete;
		viewData.complete_note = httpData?.complete_note;
		viewData.completed_by_uuid = httpData?.completed_by_uuid;
		viewData.completed_at = httpData?.completed_at;
		viewData.wrong_inv_update_by_uuid = httpData?.wrong_inv_update_by_uuid;
		viewData.wrong_inv_updated_at = httpData?.wrong_inv_updated_at;
		viewData.cancelled_by_uuid = httpData?.cancelled_by_uuid;
		viewData.cancelled_at = httpData?.cancelled_at;
		viewData.cancel_note = httpData?.cancel_note;
		viewData.purchase_order_receive_list =
			httpData?.purchase_order_receive_list?.map(item =>
				InventoryPOReceivedItemViewModel.mapFromHttpModel(item as any)
			) ?? [];
		viewData.vat_percentage = httpData?.vat_percentage;
		viewData.free_pr_no = httpData?.free_pr_no;
		viewData.free_pr_type = httpData?.free_pr_type ? EnumV2ViewModel?.mapFromHttpModel(httpData?.free_pr_type) : null;

		return viewData;
	}
}

export class InventoryPOReceiveBaseViewModel {
	complete_count: number;
	pending_count: number;
	purchase_order_responses: InventoryPOReceiveViewModel;

	static mapFromHttpModel(httpData: IInventoryPOReceiveBase): InventoryPOReceiveBaseViewModel {
		const viewData = new InventoryPOReceiveBaseViewModel();
		viewData.complete_count = httpData?.complete_count;
		viewData.pending_count = httpData?.pending_count;
		viewData.purchase_order_responses =
			(InventoryPOReceiveViewModel?.mapFromHttpModel(httpData?.purchase_order_responses) as any) ?? {};
		return viewData;
	}
}

export class InventoryPOReceivingItemViewModel extends ConcurrencyRequestV2 {
	item_name: string;
	inventory_type?: EnumV2ViewModel;
	vendor_name?: string;
	note: string;
	sku_qty: number;
	du_qty: number;
	sku_unit: IEnumV2;
	du_unit: ICorpCatalogUnit;
	vat_type: EnumV2ViewModel;
	vat_percentage: number;
	receive_fulfillment_status: IEnumV2;
	free_items: string;
	inventory_item_info: InventoryMasterInventoryItemViewModel;
	inventory_item_supplier: InventoryItemSupplierViewModel | null;
	erp_pr_no: string;
	erp_group_id: string;
	gl_id: string;
	gl_name: string;
	assert_no: string;
	part_no: string;
	net_total: number;
	ref_price: number;
	sku_price: number;
	sku_unit_price: number;
	du_unit_price: number;
	discount_rate: number;
	purchase_order?: InventoryPOReceiveViewModel;
	vendor_principal_primary_contact_person?: string;
	vendor_manufacturer_primary_contact_person?: string;

	static mapFromHttpModel(httpData: IInventoryPOReceivingItem): InventoryPOReceivingItemViewModel {
		const viewData = new InventoryPOReceivingItemViewModel();
		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;

		viewData.inventory_type = EnumV2ViewModel?.mapFromHttpModel(httpData.inventory_type ?? {});
		viewData.vendor_name = httpData?.vendor_name;
		viewData.note = httpData?.note;
		viewData.sku_qty = httpData?.sku_qty;
		viewData.du_qty = httpData?.du_qty;
		viewData.sku_unit = httpData?.sku_unit ?? {};
		viewData.du_unit = httpData?.du_unit ?? {};
		viewData.vat_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.vat_type ?? {});
		viewData.vat_percentage = httpData?.vat_percentage;
		viewData.receive_fulfillment_status = httpData?.receive_fulfillment_status ?? {};
		viewData.free_items = httpData?.free_items;
		viewData.inventory_item_info = InventoryMasterInventoryItemViewModel?.mapFromHttpModel(
			httpData?.inventory_item_info ?? {}
		);
		viewData.inventory_item_supplier = httpData?.inventory_item_supplier
			? InventoryItemSupplierViewModel.mapFromHttpModel(httpData?.inventory_item_supplier)
			: null;
    viewData.erp_pr_no = httpData?.erp_pr_no;
		viewData.erp_group_id = httpData?.erp_group_id;
		viewData.gl_id = httpData?.gl_id;
		viewData.gl_name = httpData?.gl_name;
		viewData.assert_no = httpData?.assert_no;
		viewData.part_no = httpData?.part_no;
		viewData.net_total = httpData?.net_total;
		viewData.ref_price = httpData?.ref_price;
		viewData.sku_unit_price = httpData?.sku_unit_price;
		viewData.sku_price = httpData?.sku_price;
		viewData.du_unit_price = httpData?.du_unit_price;
		viewData.discount_rate = httpData?.discount_rate;
		viewData.purchase_order = InventoryPOReceiveViewModel?.mapFromHttpModel(httpData?.purchase_order ?? {});
		//viewData.vendor_principal_primary_contact_person = httpData?.purchase_order?.vendor?.vendor_principal[0]?.principal_contact_person?.person_name
		//viewData.vendor_manufacturer_primary_contact_person = httpData?.purchase_order?.vendor?.vendor_manufacturer[0]?.manufacturer_contact_person?.person_name
		viewData.vendor_principal_primary_contact_person = httpData?.inventory_item_supplier?.principal_name ?? null;
		viewData.vendor_manufacturer_primary_contact_person = httpData?.inventory_item_supplier?.manufacturer_name ?? null;
		return viewData;
	}
}

export class InventoryPOReceivedItemViewModel extends ConcurrencyRequestV2 {
	receive_no: string;
	receive_note: string;
	receive_items: Array<InventoryReceiveItemViewModel>;
	wrong_inv?: number;
	invoice_no?: string;
	receive_type?: EnumV2ViewModel;
	//receive_type_data?:EnumV2ViewModel;
	po_id?: number;

	static mapFromHttpModel(httpData: IInventoryPOReceivedItem): InventoryPOReceivedItemViewModel {
		const viewData = new InventoryPOReceivedItemViewModel();
		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;

		viewData.receive_no = httpData?.receive_no;
		viewData.receive_note = httpData?.receive_note;
		viewData.receive_items =
			httpData?.receive_items?.map(item => InventoryReceiveItemViewModel.mapFromHttpModel(item)) ?? [];
		viewData.po_id = httpData?.id;
		viewData.receive_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.receive_type ?? ({} as any));
		viewData.invoice_no = httpData?.invoice_no;
		viewData.wrong_inv = httpData?.wrong_inv;
		return viewData;
	}
}

export class InventoryReceiveItemViewModel extends ConcurrencyRequestV2 {
	stock?: InventoryMasterStockOverviewViewModel;
	inventory_item_info: InventoryMasterInventoryItemViewModel;
	inventory_type: EnumV2ViewModel;
	receive_qty: number;
	batch_info: IInventoryBatchNo;
	mfd_date: string;
	exp_date: string;
	sku_qty: number;
	du_qty: number;
	sku_unit: number;
	du_unit: number;
	unit_price: number;
	net_total: number;
	ref_price: number;
	sku_unit_price: number;
	sku_price: number;
	du_unit_price: number;
	discount_rate: number;
	vat_percentage: number;
	is_free_item: boolean;
	free_item_type: string;
	location: string;
	movement_category: string;
	quantity: number;
	po_item_id?: number;
	note?: string;

	static mapFromHttpModel(httpData: IInventoryReceiveItem): InventoryReceiveItemViewModel {
		const viewData = new InventoryReceiveItemViewModel();
		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;

		viewData.inventory_item_info = InventoryMasterInventoryItemViewModel?.mapFromHttpModel(
			httpData?.inventory_item_info ?? {}
		);
		viewData.inventory_type = EnumV2ViewModel?.mapFromHttpModel(httpData.inventory_type ?? {});
		viewData.stock = InventoryMasterStockOverviewViewModel?.mapFromHttpModel(httpData?.stock ?? {});
		viewData.receive_qty = httpData?.receive_qty;
		viewData.batch_info = httpData?.batch_info ?? {};
		viewData.mfd_date = httpData.mfd_date;
		viewData.exp_date = httpData.exp_date;
		viewData.sku_qty = httpData.sku_qty;
		viewData.du_qty = httpData.du_qty;
		viewData.sku_unit = httpData.sku_unit;
		viewData.sku_price = httpData?.sku_price;
		viewData.du_unit = httpData.du_unit;
		viewData.unit_price = httpData.unit_price;
		viewData.net_total = httpData?.net_total;
		viewData.ref_price = httpData?.ref_price;
		viewData.sku_unit_price = httpData?.sku_unit_price;
		viewData.du_unit_price = httpData?.du_unit_price;
		viewData.discount_rate = httpData?.discount_rate;
		viewData.vat_percentage = httpData?.vat_percentage;
		viewData.is_free_item = httpData.is_free_item;
		viewData.free_item_type = httpData.free_item_type;
		viewData.location = httpData.location;
		viewData.movement_category = httpData.movement_category;
		viewData.quantity = httpData.quantity;
		viewData.po_item_id = httpData?.id;
		viewData.note = httpData?.note ?? "";
		return viewData;
	}
}
