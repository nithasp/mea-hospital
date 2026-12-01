import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { IAttachmentV2 } from "./IAttachmentV2";
import { IEnumData } from "./IEnumData";
import { IInventoryMasterCategory, IInventoryMasterSubCategory } from "./IInventoryMasterCategory";
import { IInventoryMasterItemStatus } from "./IInventoryMasterItemStatus";
import { IInventoryMasterStockOverview } from "./IInventoryMasterStockOverview";
import { IInventoryMasterSupplierManagementItemListInventoryItemDetails } from "./IInventoryMasterSupplierManagmentItemList";
import { IInventoryMasterUnit } from "./IInventoryMasterUnit";
import { IUnit } from "./IUnit";
// Inventory Master > Inventory Items
export interface IInventoryMasterInventoryItem extends IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	inventory_type: IEnumV2;
	item_id: string;
	item_name: string;
	dispensing_unit: IInventoryMasterUnit;
	stock_status: IEnumV2;
	category: IInventoryMasterCategory;
	sub_category: IInventoryMasterSubCategory;
	search_keyword: string;
	budget_type: string;
	short_name: string;
	image: [];
	document: [];
	active_status: number;
	start_date: string;
	purchase_text_message_status: number;
	purchase_text_message: string;
	specific_stock_status: number;
	stock_overviews: { id: number; stock_overview: IInventoryMasterStockOverview };
	item_status: IInventoryMasterItemStatus;
	remaining_shelf_life: string;
	note: string;
	erp_item_code: string;
	erp_item_name: string;
	erp_item_group_id: string;
	erp_item_group_name: string;
	gl_id: string;
	gl_name: string;
	unit_su: number;
	erp_connect_unit: IDispensingUnit;
	unit_du: number;
	latest_sync_on: string;
	stock_purchase: IEnumData;
	erp_active_status: number;
	erp_item_status: string;
	erp_material_type: string;
	erp_plant_id: string;
	erp_sync_cost_status: number;
	erp_unit_cost: number;
	standard_price: number;
	reference_price: number;
	last_purchase_price: number;
	fixed_unit_cost: string;
	item_cost: string;
	inventory_price: string;
	inventory_item_abc: IEnumV2;
	inventory_item_ved: IEnumV2;
	inventory_item_abcved: string;
	inventory_item_supplier: IInventoryItemsSupplierData[];
	cost_type: IEnumV2;
	remaining_qty: number;
	max_stock_level: number;
	min_stock_level: number;
	reorder_stock_level: number;
	request_to_remaining_qty: number;
	last_price: number;
	outstanding_tr_qty: number;
	outstanding_po_qty: number;
	outstanding_pr_qty: number;
	latest_purchase_order: IPurchaseOrder;
	location: string;
}

// Define interfaces for nested objects
export interface IDispensingUnit extends IConcurrencyRequestV2 {
	id: number;
	module: string;
	type: string;
	unit_local: string;
	unit_english: string;
	is_active: number;
}

export interface IItemsCategory extends IConcurrencyRequestV2 {
	id: number;
	category_item_id: number;
	category_name: string;
	type: string;
	inventory_type: IEnumV2;
	module: string;
	is_active: number;
}

// Supplier
export interface IContactInfo {
	id: number;
	phone_number: string;
	phone_type: IEnumV2;
	phone_extension: string;
	primary_contact_info: number;
	is_active: number;
}

export interface ISupplier {
	id: number;
	supplier_id: string;
	supplier_name: string;
	supplier_name_local: string;
	company_type: ICompanyType;
	business_category: IBusinessCategory;
	company_remark: ICompanyRemark;
	supplier_type: IEnumV2;
	location: IEnumV2;
	company_status: number;
	mobile_phone_number: string;
	email: string;
	website: string;
	telephone_number: string;
	fax_number: string;
	company_address_line1: string;
	company_address_line2: string;
	create_date: string;
	contact_person_contact_infos: IContactInfo[];
	primary_contact_info: IContactInfo;
}

export interface ICompanyRemark {
	id: number;
	company_remark_id: number;
	company_remark_name: string;
	is_active: number;
}

export interface IBusinessCategory {
	id: number;
	business_category_id: number;
	business_category_name: string;
	is_active: number;
}

export interface ICompanyType {
	id: number;
	company_type_id: number;
	company_type_name: string;
	is_active: number;
}

export interface IPromotionType {
	id: number;
	name: string;
	name_local: string;
	sequence: number;
	enum_type: string;
	is_active: number;
}

export interface IPromotionCriteria {
	id: number;
	is_active: number;
	promotion_type: IPromotionType;
	payment_method: IEnumV2[];
	minimum_value: string;
	minimum_quantity: string;
	discount_rate: number;
	inventory_item_supplier_free_items: IfreeType[];
}

// export interface IInventoryItemDetails {
// 	is_active: number;
// 	item_id: string;
// 	item_name: string;
// 	inventory_type: IEnumV2;
// 	id: number;
// }

// export interface IStockKeepingUnit {
// 	id: number;
// 	module: string;
// 	type: string;
// 	unit_local: string;
// 	unit_english: string;
// 	is_active: number;
// }

export interface IInventoryItemsSupplierData extends IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	vendor_id: IVendor;
	vendor_name: string;
	primary_vendor_status: number;
	purchasing_item_id: string;
	purchasing_item_name: string;
	tmptpu: string;
	vat_type: IEnumV2;
	company_remark: ICompanyRemark;
	vendor_contact_person: IContactPersonInfo;
	delivery_days: string;
	stock_keeping_unit: IUnit;
	sku_to_du: number;
	purchase_price: number;
	price_unit: number;
	inventory_item_supplier_promotion_criteria: IPromotionCriteria[];
	file_upload: IAttachmentV2;
	principal_supplier_id: ISupplier;
	principal_name: string;
	principal_contact_person: IContactPersonInfo;
	manufacturer_supplier_id: ISupplier;
	manufacturer_name: string;
	manufacture_contact_person: IContactPersonInfo;
	inventory_item_details: IInventoryMasterSupplierManagementItemListInventoryItemDetails;
}

export interface IVendor {
	id: number;
	vendor_id: string;
	vendor_name: string;
	vendor_name_local: string;
	tax_payer_number: string;
	company_registration_number: string;
	business_category: IBusinessCategory;
	company_remark: ICompanyRemark;
	email: string;
	telephone_number: string;
	fax_number: string;
	supplier_note: string;
	website: string;
	mobile_phone: string;
	location: IEnumV2;
	is_active: number;
	company_address_line1: string;
	company_address_line2: string;
	create_date: string;
	bank_name: string;
	account_number: string;
	payment_method: IEnumV2[];
	vat_type: IEnumV2;
	term_of_payment: string;
	default_days: number;
	minimum_amount: string;
	discount_rate_per_bill: string;
	minimum_amount_status: number;
	discount_rate_per_bill_status: number;
	alert_setting: number;
	alert_message: string;
	company_status: number;
	erp_supplier_code: string;
	customer_id: string;
	reference_code: string;
	main_field: string;
	vendor_principal: IVendorPrincipal[];
	vendor_manufacturer: IVendorManufacturer[];
	country_name: string;
	postal_code_name: string;
	district_name: string;
	province_name: string;
	sub_district_name: string;
	country_uuid: string;
	postal_code_uuid: string;
	district_uuid: string;
	province_uuid: string;
	sub_district_uuid: string;
	primary_contact_info: IContactInfo;
}

export interface IfreeType extends IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	quantity: string;
	free_type: IEnumV2;
	free_item_name_dto: IFreeItemName;
}

export interface IFreeItemName {
	id: number;
	name: string;
	item_id: string;
	inventory_type: IEnumV2;
}

export interface IContactPersonInfo {
	id: number;
	person_id: string;
	person_name: string;
	nick_name: string;
	email: string;
	is_active: number;
	start_date: string;
	end_date: string;
	contact_info: IContactInfo[];
	is_pinned: number;
	supplier_id: ISupplier;
	vendor_id: IVendor;
}

export interface IVendorPrincipal {
	id: number;
	principal_id: ISupplier;
	principal_name: string;
	principal_contact_person: IContactPersonInfo;
}

export interface IVendorManufacturer {
	id: number;
	manufacturer_id: ISupplier;
	manufacturer_name: string;
	manufacturer_contact_person: IContactPersonInfo;
}

export interface IPurchaseOrder extends IConcurrencyRequestV2 {
	po_number: string;
}

export interface IInventoryPurchaseHistory {
	po_no: string;
	po_date: string;
	receive_no: string;
	receive_date: string;
	vendor_name: string;
	vendor_id: number;
	vendor_code: string;
	batch_no: string;
	expire_date: string;
	unit: string;
	qty: number;
	item_cost: number;
	price_per_unit: number;
	amount: number;
	free_item: string;
}

export interface IInventoryDispenseHistory {
	dispense_date: string;
	dispense_time: string;
	patient_id: string;
	vn_an: string;
	patient_name: string;
	address: string;
	telephone_no: string;
	batch_no: string;
	expire_date: string;
	dispense_qty: string;
	prescription_note: string;
	ordering_doctor: string;
	department: string;
	station: string;
	selling_price: number;
	payment_type: Array<string>;
	note: string;
}
