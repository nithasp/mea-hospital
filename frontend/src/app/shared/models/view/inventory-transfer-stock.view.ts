import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
  IInventoryBatchMfgExpDate,
	IInventoryTransferBatchNos,
	IInventoryTransferStock,
	IInventoryTransferStockInRejectHistory,
	IInventoryTransferStockList,
	IInventoryTransferStockRequestItems
} from "../interfaces/http/IInventoryTransferStock";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterInventoryItemViewModel } from "./inventory-master-inventory-item.view";
import { IEnumV2 } from "../interfaces/base/IEnumV2";

export class InventoryTransferStockViewModel extends ConcurrencyRequestV2 {
	tr_number: string;
	requested_stock: InventoryMasterStockOverviewViewModel;
	request_to: InventoryMasterStockOverviewViewModel;
	department_uuid: string;
	stock_type: EnumV2ViewModel;
	priority: EnumV2ViewModel;
	tr_note: string;
	tr_cancel_reason: string;
	tr_reject_reason: string;
	tr_status: EnumV2ViewModel;
	received_note: string;
	dispatch_note: string;
	fulfilment_status: EnumV2ViewModel;
	transfer_request_items: InventoryTransferStockRequestItemsViewModel[];

	static mapFromHttpModel(httpData: IInventoryTransferStock): InventoryTransferStockViewModel {
		const viewData = new InventoryTransferStockViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.tr_number = httpData.tr_number;
		viewData.requested_stock = InventoryMasterStockOverviewViewModel.mapFromHttpModel(httpData.requested_stock ?? {});
		viewData.request_to = InventoryMasterStockOverviewViewModel.mapFromHttpModel(httpData.request_to ?? {});
		viewData.department_uuid = httpData.department_uuid;
		viewData.stock_type = EnumV2ViewModel.mapFromHttpModel(httpData.stock_type ?? {});
		viewData.priority = EnumV2ViewModel.mapFromHttpModel(httpData.priority ?? {});
		viewData.tr_note = httpData.tr_note;
		viewData.tr_cancel_reason = httpData.tr_cancel_reason;
		viewData.tr_reject_reason = httpData?.tr_reject_reason;
		viewData.tr_status = EnumV2ViewModel.mapFromHttpModel(httpData.tr_status ?? {});
		viewData.received_note = httpData.received_note;
		viewData.dispatch_note = httpData.dispatch_note;
		viewData.fulfilment_status = EnumV2ViewModel.mapFromHttpModel(httpData.fulfilment_status ?? {});
		viewData.transfer_request_items =
			httpData.transfer_request_items?.map(_x =>
				InventoryTransferStockRequestItemsViewModel.mapFromHttpModel(_x ?? {})
			) ?? [];

		return viewData;
	}
}

export class InventoryTransferStockRequestItemsViewModel extends ConcurrencyRequestV2 {
	inventory_type: EnumV2ViewModel;
	required_qty: number;
	is_rejected: boolean;
	unit_price: number;
	dispatch_date: string;
	is_dispatched: boolean;
	received_no: number;
	received_date: string;
	is_canceled: number;
	is_completed: number;
	cancel_reason: string;
	dispatch_status: EnumV2ViewModel;
	dispatch_qty: number;
	batch_nos: IInventoryTransferBatchNos[];
  batch_mfg_exp_date: IInventoryBatchMfgExpDate[];
	remaining_qty: number;
	max_stock_level: number;
	min_stock_level: number;
	reorder_stock_level: number;
	request_to_remaining_qty: number;
  outstanding_tr_qty: number;
  location: string;
	inventory_item_info: InventoryMasterInventoryItemViewModel;

	static mapFromHttpModel(httpData: IInventoryTransferStockRequestItems): InventoryTransferStockRequestItemsViewModel {
		const viewData = new InventoryTransferStockRequestItemsViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.inventory_type = EnumV2ViewModel.mapFromHttpModel(httpData.inventory_type ?? {});
		viewData.required_qty = httpData.required_qty;
		viewData.is_rejected = httpData.is_rejected;
		viewData.unit_price = httpData.unit_price;
		viewData.dispatch_date = httpData?.dispatch_date
			? formatLocalDateTime(httpData?.dispatch_date, "DD-MM-YYYY, hh:mm")
			: "";
		viewData.is_dispatched = httpData.is_dispatched;
		viewData.received_no = httpData.received_no;
		viewData.received_date = httpData?.received_date
			? formatLocalDateTime(httpData?.received_date, "DD-MM-YYYY, hh:mm")
			: "";
		viewData.is_canceled = httpData.is_canceled;
		viewData.is_completed = httpData.is_completed;
		viewData.cancel_reason = httpData.cancel_reason;
		viewData.dispatch_status = EnumV2ViewModel.mapFromHttpModel(httpData.dispatch_status ?? {});
		viewData.dispatch_qty = httpData.dispatch_qty;
		viewData.batch_nos = httpData.batch_nos;
    viewData.batch_mfg_exp_date = httpData?.batch_mfd_and_exp_date;
		viewData.remaining_qty = httpData.remaining_qty;
		viewData.max_stock_level = httpData.max_stock_level;
		viewData.min_stock_level = httpData.min_stock_level;
		viewData.reorder_stock_level = httpData.reorder_stock_level;
		viewData.request_to_remaining_qty = httpData.request_to_remaining_qty;
    viewData.outstanding_tr_qty = httpData.outstanding_tr_qty;
    viewData.location = httpData.location;

		viewData.inventory_item_info = InventoryMasterInventoryItemViewModel.mapFromHttpModel(
			httpData.inventory_item_info ?? {}
		);

		return viewData;
	}
}

export class InventoryTransferStockListViewModel {
	transfer_request_id: number;
	transfer_request_no: string;
	item_info: { item_id: number; item_name: string; item_quantity: number }[];
	inventory_types: string[];
	request_date: string;
	request_to: string;
	request_from: string;
	create_by: string;
	tr_status: string;
	fulfillment_status: string;
	priority: string;
	stock_type: string;
	reason: string;
  dispatch_status_flag: string;

	static mapFromHttpModel(httpData: IInventoryTransferStockList): InventoryTransferStockListViewModel {
		const viewData = new InventoryTransferStockListViewModel();

		viewData.transfer_request_id = httpData.transfer_request_id;
		viewData.transfer_request_no = httpData.transfer_request_no;
		viewData.item_info = httpData?.item_info;
		viewData.inventory_types = httpData.inventory_types;
		viewData.request_date = httpData?.request_date
			? formatLocalDateTime(httpData?.request_date, "DD-MM-YYYY, hh:mm")
			: "";
		viewData.request_to = httpData.request_to;
		viewData.request_from = httpData.request_from;
		viewData.create_by = httpData.create_by;
		viewData.tr_status = httpData.tr_status;
		viewData.fulfillment_status = httpData.fulfillment_status;
		viewData.priority = httpData.priority;
		viewData.stock_type = httpData.stock_type;
		viewData.reason = httpData.reason;
    viewData.dispatch_status_flag = httpData.dispatch_status_flag;

		return viewData;
	}
}

export class InventoryTransferStockInRejectHistoryViewModel {
	category: string;
	dispatch_date: string;
	dispatch_qty: number;
	id: number;
	inventory_type: string;
	item_id: string;
	item_name: string;
	reject_date: string;
	required_qty: number;
	unit: string;
  unit_price: number;
  cancel_reason: string;
  updated_by_name: string;
  updated_at: string;
  inventory_type_name: string;

	static mapFromHttpModel(
		httpData: IInventoryTransferStockInRejectHistory
	): InventoryTransferStockInRejectHistoryViewModel {
		const viewData = new InventoryTransferStockInRejectHistoryViewModel();

		viewData.category = httpData?.category;
		viewData.dispatch_date = httpData?.dispatch_date
			? formatLocalDateTime(httpData?.dispatch_date, "DD-MM-YYYY, hh:mm")
			: "";
		viewData.dispatch_qty = httpData?.dispatch_qty;
		viewData.id = httpData?.id;
		viewData.inventory_type = httpData?.inventory_type;
    viewData.inventory_type_name = httpData?.inventory_type_name;
		viewData.item_id = httpData?.item_id;
		viewData.item_name = httpData?.item_name;
		viewData.reject_date = httpData?.dispatch_date
			? formatLocalDateTime(httpData?.dispatch_date, "DD-MM-YYYY, hh:mm")
			: "";
		viewData.required_qty = httpData.required_qty;
		viewData.unit = httpData?.unit;
    viewData.unit_price = httpData?.unit_price;
    viewData.cancel_reason = httpData?.cancel_reason;
    viewData.updated_by_name = httpData?.updated_by_name;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";

    

		return viewData;
	}
}
