import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface IInventoryManualReceieve extends IConcurrencyRequestV2 {
	id: number;
	received_no: string;
	manual_received_type: string;
	no_of_items: number;
	total_purchase_cost: number;
	received_date: string;
}

export interface IInventoryManualDispatch extends IConcurrencyRequestV2 {
	id: number;
	dispatch_no: string;
	stock_detail: StockDetail;
	stock_manual_dispatch_items: StockManualDispatchItem[];
	manual_dispatch_type: IEnumV2;
	manual_dispatch_category: IEnumV2;
	dispatch_to: string;
	ref_receive_no: any;
	dispatch_by_uuid: string;
	dispatch_by_name: string;
	dispatch_note: string;
	document: any;
	status: any;
	priority: IEnumV2;
	destination_stock_detail?: DestinationStockDetail;
	receiving_no: any;
	total_items: number;
	received_date: any;
	received_by_uuid: any;
	received_by_name: any;
	received_note: any;
}

export interface StockDetail extends IConcurrencyRequestV2 {
	id: number;
	institution_id: any;
	institution_uuid: string;
	institution_name: string;
	department_id: any;
	department_uuid: string;
	department_name: string;
	station_id: any;
	station_uuid: string;
	station_name: string;
	stock_id: string;
	stock_name: string;
	stock_category: any;
	stock_type: IEnumV2;
	note: string;
	reference_code: any;
	cost_center: any;
	respond_cost_center: any;
	erp_stock_id: any;
	is_active: number;
	start_date: string;
	receive_by_po: number;
	tr_stock_in: any;
	tr_stock_out: number;
	purchase_request: number;
	adjust_stock: number;
	waiting_receive: any;
}

export interface StockManualDispatchItem extends IConcurrencyRequestV2 {
	id: number;
	inventory_item_info: InventoryItemInfo;
	inventory_type: IEnumV2;
	dispense_qty: number;
	mfd_date: string;
	exp_date: string;
	note?: string;
	unit_price: number;
	is_dispatched: number;
	batch: Batch[];
	movement_category: string;
	quantity: number;
}

export interface InventoryItemInfo extends IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	inventory_type: IEnumV2;
	item_id: string;
	item_name: string;
	dispensing_unit: DispensingUnit;
	stock_status: IEnumV2;
	category: Category;
	sub_category: SubCategory;
	search_keyword: string;
	budget_type: string;
	short_name: string;
	image: any[];
	document: Document[];
	active_status: number;
	start_date: string;
	purchase_text_message_status: number;
	purchase_text_message: string;
	specific_stock_status: number;
	stock_overviews: StockOverview[];
	item_status: any;
	remaining_shelf_life: string;
	note: string;
	erp_item_code: string;
	erp_item_name: string;
	erp_item_group_id: string;
	erp_item_group_name: string;
	gl_id: string;
	gl_name: string;
	unit_su: number;
	erp_connect_unit: any;
	unit_du: number;
	latest_sync_on: string;
	stock_purchase: any;
	erp_active_status: number;
	erp_item_status: string;
	erp_material_type: string;
	erp_plant_id: string;
	erp_sync_cost_status: number;
	erp_unit_cost: number;
	standard_price: number;
	reference_price: number;
	last_purchase_price: number;
	cost_type: IEnumV2;
	fixed_unit_cost: string;
	item_cost: string;
	inventory_price: string;
	inventory_item_abc: IEnumV2;
	inventory_item_ved: IEnumV2;
	inventory_item_abcved: any;
	inventory_item_supplier: any[];
}

export interface DispensingUnit {
	created_at: string;
	updated_at: string;
	deleted_at: any;
	created_by: string;
	updated_by: string;
	deleted_by: any;
	created_by_name: any;
	updated_by_name: any;
	deleted_by_name: any;
	id: number;
	module: string;
	type: string;
	unit_local: string;
	unit_english: string;
	is_active: number;
}

export interface StockOverview {
	id: number;
	stock_overview: StockOverviewDetail;
}

export interface StockOverviewDetail extends IConcurrencyRequestV2 {
	id: number;
	institution_id: any;
	institution_uuid: string;
	institution_name: string;
	department_id: any;
	department_uuid: string;
	department_name: string;
	station_id: any;
	station_uuid: string;
	station_name: string;
	stock_id: string;
	stock_name: string;
	stock_category: any;
	stock_type: IEnumV2;
	note?: string;
	reference_code?: string;
	cost_center: any;
	respond_cost_center: any;
	erp_stock_id: any;
	is_active: number;
	start_date: string;
	receive_by_po: number;
	tr_stock_in: any;
	tr_stock_out: number;
	purchase_request: number;
	adjust_stock: number;
	waiting_receive: any;
}

export interface Batch {
	id: number;
	batch_dispatch_quantity: number;
	batch_info: BatchInfo;
}

export interface BatchInfo extends IConcurrencyRequestV2 {
	id: number;
	batch_no: string;
}

export interface Category extends IConcurrencyRequestV2 {
	id: number;
	category_item_id: any;
	category_name: string;
	type: string;
	inventory_type: any;
	module: string;
	is_active: number;
}

export interface SubCategory extends IConcurrencyRequestV2 {
	id: number;
	module: string;
	type: string;
	category_name: string;
	category_description: string;
	is_active: number;
}

export interface DestinationStockDetail extends IConcurrencyRequestV2 {
	id: number;
	institution_id: any;
	institution_uuid: string;
	institution_name: string;
	department_id: any;
	department_uuid: string;
	department_name: string;
	station_id: any;
	station_uuid: string;
	station_name: string;
	stock_id: string;
	stock_name: string;
	stock_category: any;
	stock_type: IEnumV2;
	note: string;
	reference_code: any;
	cost_center: any;
	respond_cost_center: any;
	erp_stock_id: any;
	is_active: number;
	start_date: string;
	receive_by_po: number;
	tr_stock_in: number;
	tr_stock_out: number;
	purchase_request: number;
	adjust_stock: number;
	waiting_receive: number;
}
