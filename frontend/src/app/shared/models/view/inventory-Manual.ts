import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryManualDispatch, IInventoryManualReceieve } from "../interfaces/http/IInventoryManual";

export class InventoryManualReceieveViewModel extends ConcurrencyRequestV2 {
	manual_received_type: string;
	received_no: string;
	no_of_items: number;
	total_purchase_cost: number;
	received_date: string;

	static mapFromHttpModel(httpData: IInventoryManualReceieve): InventoryManualReceieveViewModel {
		const viewData = new InventoryManualReceieveViewModel();

		viewData.id = httpData.id;
		viewData.manual_received_type = httpData.manual_received_type;
		viewData.received_no = httpData.received_no;
		viewData.no_of_items = httpData.no_of_items;
		viewData.total_purchase_cost = httpData.total_purchase_cost;
		viewData.received_date = httpData.received_date;

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class InventoryManualDispatchViewModel extends ConcurrencyRequestV2 {
	destination_stock_detail: string | undefined;
	dispatch_no: string;
	manual_dispatch_type: string;
	total_items: number;
	purchase_cost: string | undefined;
	received_date: string;
	item_status: string | undefined;
	priority: string | undefined;
	stock_manual_dispatch_items: any;

	static mapFromHttpModel(httpData: IInventoryManualDispatch): InventoryManualDispatchViewModel {
		const viewData = new InventoryManualDispatchViewModel();

		viewData.id = httpData.id;
		viewData.destination_stock_detail = httpData.destination_stock_detail
			? httpData.destination_stock_detail?.stock_name
			: undefined;
		viewData.dispatch_no = httpData.dispatch_no;
		viewData.manual_dispatch_type = httpData.manual_dispatch_type.name;
		viewData.total_items = httpData.total_items;
		viewData.purchase_cost = undefined; // TODO:: check wirh APIs
		viewData.received_date = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.item_status = httpData.status ? httpData.status?.name : undefined;
		viewData.priority = httpData.priority ? httpData.priority?.name : undefined;

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.stock_manual_dispatch_items = httpData.stock_manual_dispatch_items;

		return viewData;
	}
}

// export class InventoryManualReceieveItemsViewModel extends ConcurrencyRequestV2 {
// 	item_name: string;
// 	inventory_type: string;
// 	unit: string;
// 	receive_qty: string;
// 	batch_no: string;
// 	unit_price: string;
// 	location: string;
// 	mfd_date: string;
// 	exp_date: string;
// 	note: string;

// 	static mapFromHttpModel(httpData: IInventoryManualItems): InventoryManualReceieveItemsViewModel {
// 		const viewData = new InventoryManualReceieveItemsViewModel();

// 		httpData.stock_manual_receive_items.forEach(item => {
// 			const viewData = new InventoryManualReceieveItemsViewModel();
// 			viewData.id = item.id;

// 			viewData.item_name = item.inventory_item_info.item_name; // Adjust based on actual property
// 			viewData.inventory_type = item.inventory_type?.name; // Adjust based on how you want to get the name
// 			viewData.unit = item.receive_qty.toString(); // Adjust based on actual property
// 			viewData.receive_qty = item.receive_qty.toString(); // Convert to string if needed
// 			viewData.batch_no = item.batch_info.batch_no; // Adjust based on actual property
// 			viewData.unit_price = item.unit_price.toString(); // Convert to string if needed
// 			viewData.location = "location"; // Assuming location is in stock_detail
// 			viewData.mfd_date = item.mfd_date;
// 			viewData.exp_date = item.exp_date;
// 			viewData.note = item.note;

// 			// Optionally, map created and updated fields if necessary
// 			viewData.created_at = httpData?.created_at
// 				? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a")
// 				: "";
// 			viewData.created_by = httpData.created_by;
// 			viewData.created_by_name = httpData.created_by_name;
// 			viewData.updated_at = httpData?.updated_at
// 				? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a")
// 				: "";
// 			viewData.updated_by = httpData.updated_by;
// 			viewData.updated_by_name = httpData.updated_by_name;

// 			viewDataList.push(viewData);
// 		});

// 		return viewDataList;

// 		return viewData;
// 	}
// }
