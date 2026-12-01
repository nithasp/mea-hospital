import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import {
	IInventoryWaitingReceiveDispatchItem,
	IInventoryWaitingReceiveItem,
  IInventoryWaitingReceiveList
} from "../interfaces/http/IInventoryWaitingReceive";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { EnumV2ViewModel } from "./enum-v2.view";
import { AttachmentV2ViewModel } from "./attachementv2.view";
import { InventoryMasterInventoryItemViewModel } from "./inventory-master-inventory-item.view";
import { InventoryMasterBatchNoViewModel } from "./inventory-master-batch-no.view";

export class InventoryWaitingReceiveItemViewModel extends ConcurrencyRequestV2 {
	dispatch_no: string;
	from_stock_detail: InventoryMasterStockOverviewViewModel;
	stock_manual_dispatch_items: Array<InventoryWaitingReceiveDispatchItemViewModel>;
	manual_dispatch_type: EnumV2ViewModel;
	manual_dispatch_category: EnumV2ViewModel;
	dispatch_to: string;
	ref_receive_no?: string;
	dispatch_by_uuid: string;
	dispatch_by_name: string;
	dispatch_note: string;
	dispatch_status: EnumV2ViewModel;
	fulfillment_status: string;
	document: AttachmentV2ViewModel;
	priority: EnumV2ViewModel;
	stock_detail: InventoryMasterStockOverviewViewModel;
	receiving_no?: string;
	total_items: number;
	received_date: string;
	received_by_uuid: string;
	received_by_name: string;
	received_note: string;

	static mapFromHttpModel(httpData: IInventoryWaitingReceiveItem): InventoryWaitingReceiveItemViewModel {
		const viewData = new InventoryWaitingReceiveItemViewModel();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.dispatch_no = httpData?.dispatch_no;
		viewData.from_stock_detail = InventoryMasterStockOverviewViewModel?.mapFromHttpModel(
			httpData?.from_stock_detail ?? {}
		);
		viewData.stock_manual_dispatch_items =
			httpData?.stock_manual_dispatch_items?.map(item =>
				InventoryWaitingReceiveDispatchItemViewModel.mapFromHttpModel(item)
			) ?? [];
		viewData.manual_dispatch_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.manual_dispatch_type ?? {});
		viewData.manual_dispatch_category = EnumV2ViewModel?.mapFromHttpModel(httpData?.manual_dispatch_category ?? {});
		viewData.dispatch_to = httpData?.dispatch_to;
		viewData.ref_receive_no = httpData?.ref_receive_no;
		viewData.dispatch_by_uuid = httpData?.dispatch_by_uuid;
		viewData.dispatch_by_name = httpData?.dispatch_by_name;
		viewData.dispatch_note = httpData?.dispatch_note;
		viewData.dispatch_status = EnumV2ViewModel?.mapFromHttpModel(httpData?.dispatch_status ?? {});
		viewData.fulfillment_status = httpData?.fulfillment_status;
		viewData.document = httpData.document ? AttachmentV2ViewModel.mapFromHttpModel(httpData.document) : ({} as any);
		viewData.priority = EnumV2ViewModel?.mapFromHttpModel(httpData?.priority ?? {});
		viewData.stock_detail = InventoryMasterStockOverviewViewModel?.mapFromHttpModel(httpData?.stock_detail ?? {});
		viewData.receiving_no = httpData?.receiving_no;
		viewData.total_items = httpData?.total_items;
		viewData.received_date = httpData?.received_date;
		viewData.received_by_uuid = httpData?.received_by_uuid;
		viewData.received_by_name = httpData?.received_by_name;
		viewData.received_note = httpData?.received_note;
		return viewData;
	}
}


export class InventoryWaitingReceiveDispatchItemViewModel extends ConcurrencyRequestV2 {
	inventory_item_info: InventoryMasterInventoryItemViewModel;
	inventory_type: EnumV2ViewModel;
	dispense_qty: number;
	mfd_date: string;
	exp_date: string;
	note: string;
	unit_price: number;
	is_dispatched: number;
	batch: InventoryMasterBatchNoViewModel;
	receive_fulfillment_status: EnumV2ViewModel;
	location: EnumV2ViewModel;
	movement_category: string;
	quantity: number;

	static mapFromHttpModel(
		httpData: IInventoryWaitingReceiveDispatchItem
	): InventoryWaitingReceiveDispatchItemViewModel {
		const viewData = new InventoryWaitingReceiveDispatchItemViewModel();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.inventory_item_info = InventoryMasterInventoryItemViewModel?.mapFromHttpModel(
			httpData?.inventory_item_info ?? {}
		);
		viewData.inventory_type = EnumV2ViewModel?.mapFromHttpModel(httpData?.inventory_type ?? {});
		viewData.dispense_qty = httpData?.dispense_qty;
		viewData.mfd_date = httpData?.mfd_date;
		viewData.exp_date = httpData?.exp_date;
		viewData.note = httpData?.note;
		viewData.unit_price = httpData?.unit_price;
		viewData.is_dispatched = httpData?.is_dispatched;
		viewData.batch = InventoryMasterBatchNoViewModel?.mapFromHttpModel(httpData?.batch ?? {});
		viewData.receive_fulfillment_status = EnumV2ViewModel?.mapFromHttpModel(httpData?.receive_fulfillment_status ?? {});
		viewData.location = EnumV2ViewModel?.mapFromHttpModel(httpData?.location ?? {});
		viewData.movement_category = httpData?.movement_category;
		viewData.quantity = httpData?.quantity;

		return viewData;
	}
}

export class InventoryWaitingReceiveListModel {
  id:number
  created_at: string;
	dispatch_no: string;
	from_stock_detail: string;
	manual_dispatch_category: string
	fulfillment_status: string;
  priority:string

	static mapFromHttpModel(httpData: IInventoryWaitingReceiveList): InventoryWaitingReceiveListModel {
    const viewData = new InventoryWaitingReceiveListModel();
    //viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.created_at = httpData?.created_at ?? null;
    viewData.id = httpData?.id ?? 0;
		viewData.dispatch_no = httpData?.dispatch_no ?? 'dispatch No';
		viewData.from_stock_detail = httpData?.from_stock_detail
		viewData.manual_dispatch_category = httpData?.manual_dispatch_category;
		viewData.fulfillment_status = httpData?.fulfillment_status;
    viewData.priority = httpData?.priority;
		return viewData;
  }
}
