import { FormControl, Validators } from "@angular/forms";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions";

import { InventoryMasterItemsViewModel } from "../view/inventory-master-items.view";

interface IInventoryMasterItemsForm {
	id: FormControl<number | null>;
	is_active: FormControl<number | null>;
	inventory_type: FormControl<number | null>;
	item_id: FormControl<string | null>;
	item_name: FormControl<string | null>;
	dispensing_unit: FormControl<number | null>;
	stock_status: FormControl<number | null>;
	category: FormControl<number | null>;
	sub_category: FormControl<number | null>;
	search_keyword: FormControl<string | null>;
	budget_type: FormControl<string | null>;
	short_name: FormControl<string | null>;
	inventory_item_abc: FormControl<number | null>;
	inventory_item_ved: FormControl<number | null>;
	active_status: FormControl<boolean | null>;
	start_date: FormControl<string | null>;
	purchase_text_message_status: FormControl<boolean | null>;
	purchase_text_message: FormControl<string | null>;
	specific_stock_status: FormControl<boolean | null>;
	stock_name: FormControl<number | null>;
	item_status: FormControl<any>; // Adjust the type accordingly
	remaining_shelf_life: FormControl<string | null>;
	note: FormControl<string | null>;
	erp_item_code: FormControl<string | null>;
	erp_item_name: FormControl<string | null>;
	erp_item_group_id: FormControl<string | null>;
	erp_item_group_name: FormControl<string | null>;
	gl_id: FormControl<string | null>;
	gl_name: FormControl<string | null>;
	unit_su: FormControl<number | null>;
	erp_connect_unit: FormControl<number | null>;
	unit_du: FormControl<number | null>;
	latest_sync_on: FormControl<string | null>;
	stock_purchase: FormControl<number | null>;
	erp_active_status: FormControl<number | null>;
	erp_item_status: FormControl<string | null>;
	erp_material_type: FormControl<string | null>;
	erp_plant_id: FormControl<string | null>;
	erp_sync_cost_status: FormControl<number | null>;
	erp_unit_cost: FormControl<number | null>;
	standard_price: FormControl<number | null>;
	reference_price: FormControl<number | null>;
	last_purchase_price: FormControl<number | null>;
	cost_type: FormControl<number | null>;
	fixed_unit_cost: FormControl<string | null>;
	item_cost: FormControl<string | null>;
	inventory_price: FormControl<string | null>;
	image: FormControl<number[] | null>;
	document: FormControl<number[] | null>;
}

export class InventoryMasterItemsForm implements IInventoryMasterItemsForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(0);
	inventory_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	item_id = new FormControl<string | null>(null);
	item_name = new FormControl<string | null>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	dispensing_unit = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	stock_status = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	category = new FormControl<number | null>(null);
	sub_category = new FormControl<number | null>(null);
	search_keyword = new FormControl<string | null>("");
	budget_type = new FormControl<string | null>("");
	short_name = new FormControl<string | null>("");
	inventory_item_abc = new FormControl<number | null>(null);
	inventory_item_ved = new FormControl<number | null>(null);
	active_status = new FormControl<boolean | null>(true);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), {
		validators: [Validators.required]
	});
	purchase_text_message_status = new FormControl<boolean | null>(false);
	purchase_text_message = new FormControl<string | null>("");
	specific_stock_status = new FormControl<boolean | null>(false);
	stock_name = new FormControl<number | null>(null);
	item_status = new FormControl<any>(null); // TODO::
	remaining_shelf_life = new FormControl<string | null>("");
	note = new FormControl<string | null>("");
	erp_item_code = new FormControl<string | null>("");
	erp_item_name = new FormControl<string | null>("");
	erp_item_group_id = new FormControl<string | null>("");
	erp_item_group_name = new FormControl<string | null>("");
	gl_id = new FormControl<string | null>("");
	gl_name = new FormControl<string | null>("");
	unit_su = new FormControl<number | null>(0);
	erp_connect_unit = new FormControl<number | null>(null);
	unit_du = new FormControl<number | null>(0);
	latest_sync_on = new FormControl<string | null>("");
	stock_purchase = new FormControl<number | null>(null);
	erp_active_status = new FormControl<number | null>(0);
	erp_item_status = new FormControl<string | null>("");
	erp_material_type = new FormControl<string | null>("");
	erp_plant_id = new FormControl<string | null>("");
	erp_sync_cost_status = new FormControl<number | null>(0);
	erp_unit_cost = new FormControl<number | null>(0);
	standard_price = new FormControl<number | null>(null);
	reference_price = new FormControl<number | null>(null);
	last_purchase_price = new FormControl<number | null>(0);
	cost_type = new FormControl<number | null>(null);
	fixed_unit_cost = new FormControl<string | null>("");
	item_cost = new FormControl<string | null>("");
	inventory_price = new FormControl<string | null>("");
	image = new FormControl<number[] | null>([]);
	document = new FormControl<number[] | null>([]);
}
export class InventoryMasterItemsFormModel {
	id: number | null;
	is_active: number | null;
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
	active_status: boolean | null;
	start_date: string | null;
	purchase_text_message_status: boolean | null;
	purchase_text_message: string | null;
	specific_stock_status: boolean | null;
	stock_name: number | null;
	item_status: any;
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
	image: number[] | null;
	document: number[] | null;

	static mapFromViewModel(viewData: InventoryMasterItemsViewModel): InventoryMasterItemsFormModel {
		const formData = new InventoryMasterItemsFormModel();
		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.inventory_type = viewData.inventory_type ? viewData.inventory_type.id : null;
		formData.item_id = viewData.item_id;
		formData.item_name = viewData.item_name;
		formData.dispensing_unit = viewData.inventory_type ? viewData.dispensing_unit.id : null;
		formData.stock_status = viewData.stock_status.id;
		formData.category = viewData.category ? viewData.category.id : null;
		formData.sub_category = viewData.sub_category ? viewData.sub_category.id : null;
		formData.search_keyword = viewData.search_keyword;
		formData.budget_type = viewData.budget_type;
		formData.short_name = viewData.short_name;
		formData.inventory_item_abc = viewData.inventory_item_abc;
		formData.inventory_item_ved = viewData.inventory_item_ved;
		formData.active_status = viewData.active_status;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.purchase_text_message_status = viewData.purchase_text_message_status;
		formData.purchase_text_message = viewData.purchase_text_message;
		formData.specific_stock_status = viewData.specific_stock_status;
		formData.stock_name = viewData.stock_name
			? viewData.stock_name.map((item: { stock_overview: { id: any } }) => parseInt(item.stock_overview.id))
			: null;
		formData.item_status = viewData.item_status ? viewData.item_status.id : null;
		formData.remaining_shelf_life = viewData.remaining_shelf_life;
		formData.note = viewData.note;
		// formData.erp_item_code = viewData.erp_item_code;
		// formData.erp_item_name = viewData.erp_item_name;
		// formData.erp_item_group_id = viewData.erp_item_group_id;
		// formData.erp_item_group_name = viewData.erp_item_group_name;
		// formData.gl_id = viewData.gl_id;
		// formData.gl_name = viewData.gl_name;
		// formData.unit_su = viewData.unit_su;
		// formData.erp_connect_unit = viewData.erp_connect_unit;
		// formData.unit_du = viewData.unit_du;
		// formData.latest_sync_on = viewData.latest_sync_on;
		// formData.stock_purchase = viewData.stock_purchase;
		// formData.erp_active_status = viewData.erp_active_status;
		// formData.erp_item_status = viewData.erp_item_status;
		// formData.erp_material_type = viewData.erp_material_type;
		// formData.erp_plant_id = viewData.erp_plant_id;
		// formData.erp_sync_cost_status = viewData.erp_sync_cost_status;
		// formData.erp_unit_cost = viewData.erp_unit_cost;

		formData.standard_price = viewData.standard_price;
		formData.reference_price = viewData.reference_price;
		formData.last_purchase_price = viewData.last_purchase_price;
		formData.cost_type = viewData.cost_type;
		formData.fixed_unit_cost = viewData.fixed_unit_cost;
		formData.item_cost = viewData.item_cost;
		formData.inventory_price = viewData.inventory_price;

		formData.image = viewData.image ? viewData.image?.map((item: any) => parseInt(item.id)) : null;
		formData.document = viewData.document ? viewData.document.map((files: any) => parseInt(files.id)) : null;

		return formData;
	}
}
