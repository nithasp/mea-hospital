import { formatDate } from "@shared/functions/date.functions";

import { InventoryMasterInventoryItemFormModel } from "../forms/inventory-master-inventory-item.form";

export class InventoryMasterInventoryItemPayload {
	id?: number;
	is_active: number;
	inventory_type: number | null;
	item_id: string | null;
	item_name: string | null;
	dispensing_unit: number | null;
	stock_status: number | null;
	category: number | null;
	sub_category: number | null;
	search_keyword: string | null;
	budget_type: string | null;
	short_name: string | null;
	inventory_item_abc: number | null;
	inventory_item_ved: number | null;
	start_date: string | Date;
	purchase_text_message_status: number | null;
	purchase_text_message: string | null;
	specific_stock_status: number | null;
	item_status: number;
	remaining_shelf_life: string | null;
	note: string | null;
	erp_item_code: string | null;
	erp_item_name: string | null;
	erp_item_group_id: string | null;
	erp_item_group_name: string | null;
	gl_id: string | null;
	gl_name: string | null;
	unit_su: number | null;
	erp_connect_unit: number | null;
	unit_du: number | null;
	latest_sync_on: string | null;
	stock_purchase: number | null;
	erp_active_status: number | null;
	erp_item_status: string | null;
	erp_material_type: string | null;
	erp_plant_id: string | null;
	erp_sync_cost_status: number | null;
	erp_unit_cost: number | null;
	standard_price: number | null;
	reference_price: number | null;
	last_purchase_price: number | null;
	cost_type: number | null;
	fixed_unit_cost: string | null;
	item_cost: string | null;
	inventory_price: string | null;
	stock_overviews: number[] | null;
	image: number[] | null;
	document: number[] | null;

	static mapFromFormModel(formData: InventoryMasterInventoryItemFormModel): InventoryMasterInventoryItemPayload {
		const payload = new InventoryMasterInventoryItemPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		payload.inventory_type = formData.inventory_type;
		payload.item_id = formData.item_id;
		payload.item_name = formData.item_name;
		payload.dispensing_unit = formData.dispensing_unit;
		payload.stock_status = formData.stock_status;
		payload.category = formData.category;
		payload.sub_category = formData.sub_category;
		payload.search_keyword = Array.isArray(formData.search_keyword)
			? formData.search_keyword.join(", ")
			: formData.search_keyword;
		payload.budget_type = formData.budget_type;
		payload.short_name = formData.short_name;
		payload.inventory_item_abc = formData.inventory_item_abc;
		payload.inventory_item_ved = formData.inventory_item_ved;
		payload.start_date = formatDate(formData.start_date!, "DD-MM-YYYY");
		payload.purchase_text_message_status = formData.purchase_text_message_status === true ? 1 : 0;
		payload.purchase_text_message = formData.purchase_text_message;
		payload.specific_stock_status = formData.specific_stock_status === true ? 1 : 0;
		payload.item_status = formData.item_status;
		payload.remaining_shelf_life = formData.remaining_shelf_life?.toString() ?? "";
		payload.note = formData.note;
		// Roadmaps: Do not uncomment these line blowing til any confirmed
		// payload.erp_item_code = formData.erp_item_code;
		// payload.erp_item_name = formData.erp_item_name;
		// payload.erp_item_group_id = formData.erp_item_group_id;
		// payload.erp_item_group_name = formData.erp_item_group_name;
		// payload.gl_id = formData.gl_id;
		// payload.gl_name = formData.gl_name;
		// payload.unit_su = formData.unit_su;
		// payload.erp_connect_unit = formData.erp_connect_unit;
		// payload.unit_du = formData.unit_du;
		// payload.latest_sync_on = formData.latest_sync_on;
		// payload.stock_purchase = formData.stock_purchase;
		// payload.erp_active_status = formData.erp_active_status;
		// payload.erp_item_status = formData.erp_item_status;
		// payload.erp_material_type = formData.erp_material_type;
		// payload.erp_plant_id = formData.erp_plant_id;
		// payload.erp_sync_cost_status = formData.erp_sync_cost_status;
		// payload.erp_unit_cost = formData.erp_unit_cost;
		// Roadmaps: Do not uncomment these line above til any confirmed
		payload.standard_price = formData.standard_price;
		payload.reference_price = formData.reference_price;
		payload.last_purchase_price = formData.last_purchase_price;
		payload.cost_type = formData.cost_type;
		payload.fixed_unit_cost = formData.fixed_unit_cost;
		payload.item_cost = formData.item_cost;
		payload.inventory_price = formData.inventory_price;

		payload.stock_overviews = formData.stock_name;

		payload.image = formData.image;
		payload.document = formData.document;

		return payload;
	}
}
