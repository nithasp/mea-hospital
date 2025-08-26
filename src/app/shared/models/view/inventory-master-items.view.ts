import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterItems } from "../interfaces/http/IInventoryMasterItems";

export class InventoryMasterItemsViewModel extends ConcurrencyRequestV2 {
	inventory_type: any | null;
	item_name: string | null;
	item_id: string | null;
	category: any | null;
	sub_category: any | null;
	dispensing_unit: any | null;
	stock_status: any | null;
	dispensing: any | null;

	start_date: any | null;
	status_label: string;
	search_keyword: string | null;
	budget_type: string;
	short_name: string;
	inventory_item_abc: any | null;
	inventory_item_ved: any | null;
	purchase_text_message_status: boolean | null;
	purchase_text_message: string | null;

	stock_name: any | null;
	item_status: any | null;
	remaining_shelf_life: string | null;
	note: string | null;

	standard_price: number | null;
	reference_price: number | null;
	last_purchase_price: number | null;
	cost_type: number | null;
	fixed_unit_cost: string | null;
	item_cost: string | null;
	inventory_price: string | null;
	active_status: boolean | null;
	specific_stock_status: boolean | null;
	inventory_item_abcved: string | null;
	image: number[] | null;
	document: number[] | null;

	static mapFromHttpModel(httpData: IInventoryMasterItems): InventoryMasterItemsViewModel {
		const viewData = new InventoryMasterItemsViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.inventory_type = httpData.inventory_type;
		viewData.item_name = httpData.item_name;
		viewData.active_status = httpData.active_status === 1 ? true : false;
		viewData.item_id = httpData.item_id;
		viewData.category = httpData.category;
		viewData.sub_category = httpData.sub_category;
		viewData.dispensing_unit = httpData.dispensing_unit;
		viewData.stock_status = httpData.stock_status;
		viewData.status_label = (httpData.active_status ? 1 : 0) === 1 ? "active" : "inactive";
		viewData.start_date = httpData.start_date;

		viewData.search_keyword = httpData.search_keyword;

		viewData.budget_type = httpData.budget_type;
		viewData.short_name = httpData.short_name;
		viewData.inventory_item_abc = httpData.inventory_item_abc ? httpData.inventory_item_abc.id : null;
		viewData.inventory_item_ved = httpData.inventory_item_ved ? httpData.inventory_item_ved.id : null;
		viewData.purchase_text_message_status = httpData.purchase_text_message_status === 1 ? true : false;
		viewData.purchase_text_message = httpData.purchase_text_message;

		viewData.stock_name = httpData.stock_overviews;
		viewData.item_status = httpData.item_status;
		viewData.remaining_shelf_life = httpData.remaining_shelf_life;
		viewData.note = httpData.note;

		viewData.standard_price = httpData.standard_price;
		viewData.reference_price = httpData.reference_price;
		viewData.last_purchase_price = httpData.last_purchase_price;
		viewData.cost_type = httpData.cost_type ? httpData.cost_type.id : null;
		viewData.fixed_unit_cost = httpData.fixed_unit_cost;
		viewData.item_cost = httpData.item_cost;
		viewData.inventory_price = httpData.inventory_price;
		viewData.specific_stock_status = httpData.specific_stock_status === 1 ? true : false;

		viewData.inventory_item_abcved = httpData.inventory_item_abcved;

		viewData.image = httpData.image;
		viewData.document = httpData.document;

		return viewData;
	}
}
