import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { formatLocalDate, formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
	ICompanyRemark,
	IInventoryMasterInventoryItem,
	IVendor,
	IInventoryPurchaseHistory,
	IInventoryDispenseHistory
} from "../interfaces/http/IInventoryMasterInventoryItem";
import { IInventoryMasterStockOverview } from "../interfaces/http/IInventoryMasterStockOverview";
import { EnumV2ViewModel } from "./enum-v2.view";
import {
	InventoryMasterCategoryViewModel,
	InventoryMasterSubCategoryViewModel
} from "./inventory-master-category.view";
import { InventoryMasterItemStatusViewModel } from "./inventory-master-item-status.view";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { InventoryMasterUnitViewModel } from "./inventory-master-unit.view";
import { InventoryItemSupplierViewModel } from "./inventory-purchase-request.view";

export class InventoryMasterInventoryItemViewModel extends ConcurrencyRequestV2 {
	inventory_type: EnumV2ViewModel;
	item_name: string | null;
	item_id: string;
	category: InventoryMasterCategoryViewModel;
	sub_category: InventoryMasterSubCategoryViewModel;
	dispensing_unit: InventoryMasterUnitViewModel;
	stock_status: EnumV2ViewModel;

	start_date: string;
	status_label: string;
	search_keyword: string;
	budget_type: string;
	short_name: string;
	inventory_item_abc: EnumV2ViewModel;
	inventory_item_ved: EnumV2ViewModel;
	purchase_text_message_status: boolean;
	purchase_text_message: string;

	stock_name: { id: number; stock_overview: InventoryMasterStockOverviewViewModel }[];

	item_status: InventoryMasterItemStatusViewModel;
	remaining_shelf_life: number;
	note: string;

	standard_price: number;
	reference_price: number;
	last_purchase_price: number;
	cost_type: EnumV2ViewModel;
	fixed_unit_cost: string;
	item_cost: string;
	inventory_price: string;
	active_status: boolean;
	specific_stock_status: boolean;
	inventory_item_abcved: string;
	image: number[];
	document: number[];
	remaining_qty: number;
	max_stock_level: number;
	min_stock_level: number;
	reorder_stock_level: number;
	request_to_remaining_qty: number;
	last_price: number;
	outstanding_tr_qty: number;
	outstanding_po_qty: number;
	outstanding_pr_qty: number;
	po_number: string;
	po_date: string;
	erp_item_group_id: string;
	erp_active_status: number;
	erp_connect_unit: {} | null;
	erp_item_code: string;
	erp_item_group_name: string;
	erp_item_name: string;
	erp_item_status: string;
	erp_material_type: string;
	erp_plant_id: string;
	erp_sync_cost_status: number;
	erp_unit_cost: number;
	gl_id: string;
	gl_name: string;
	unit_du: number;
	unit_su: number;
	vendor: VendorViewModel;
	location: string;
	stock_overviews: { id: number; stock_overview: IInventoryMasterStockOverview };
	inventory_item_supplier: InventoryItemSupplierViewModel[];

	static mapFromHttpModel(httpData: IInventoryMasterInventoryItem): InventoryMasterInventoryItemViewModel {
		const viewData = new InventoryMasterInventoryItemViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.inventory_type = EnumV2ViewModel.mapFromHttpModel(httpData.inventory_type ?? {});
		viewData.item_name = httpData.item_name;
		viewData.active_status = !!httpData.active_status;
		viewData.item_id = httpData.item_id;
		viewData.category = InventoryMasterCategoryViewModel.mapFromHttpModel(httpData.category ?? {});
		viewData.sub_category = InventoryMasterSubCategoryViewModel.mapFromHttpModel(httpData.sub_category ?? {});
		viewData.dispensing_unit = InventoryMasterUnitViewModel.mapFromHttpModel(httpData.dispensing_unit ?? {});
		viewData.stock_status = EnumV2ViewModel.mapFromHttpModel(httpData.stock_status ?? {});
		viewData.status_label = !!httpData.is_active ? "active" : "inactive";
		viewData.start_date = httpData.start_date;

		viewData.search_keyword = httpData.search_keyword;

		viewData.budget_type = httpData.budget_type;
		viewData.short_name = httpData.short_name;
		viewData.inventory_item_abc = EnumV2ViewModel.mapFromHttpModel(httpData.inventory_item_abc ?? {});
		viewData.inventory_item_ved = EnumV2ViewModel.mapFromHttpModel(httpData.inventory_item_ved ?? {});
		viewData.purchase_text_message_status = httpData.purchase_text_message_status === 1 ? true : false;
		viewData.purchase_text_message = httpData.purchase_text_message;

		viewData.stock_name = Array.isArray(httpData.stock_overviews)
			? httpData.stock_overviews.map((item: any) => ({
					id: item.id,
					stock_overview: InventoryMasterStockOverviewViewModel.mapFromHttpModel(item.stock_overview ?? {})
			  }))
			: [];

		viewData.item_status = InventoryMasterItemStatusViewModel.mapFromHttpModel(httpData.item_status ?? {});
		viewData.remaining_shelf_life = Number(httpData.remaining_shelf_life);
		viewData.note = httpData.note;

		viewData.standard_price = httpData.standard_price;
		viewData.reference_price = httpData.reference_price;
		viewData.last_purchase_price = httpData.last_purchase_price;
		viewData.cost_type = EnumV2ViewModel.mapFromHttpModel(httpData.cost_type ?? {});
		viewData.fixed_unit_cost = httpData.fixed_unit_cost;
		viewData.item_cost = httpData.item_cost;
		viewData.inventory_price = httpData.inventory_price;
		viewData.specific_stock_status = httpData.specific_stock_status === 1 ? true : false;

		viewData.inventory_item_abcved = httpData.inventory_item_abcved;

		viewData.image = httpData.image;
		viewData.document = httpData.document;
		viewData.remaining_qty = httpData?.remaining_qty;
		viewData.max_stock_level = httpData?.max_stock_level;
		viewData.min_stock_level = httpData?.min_stock_level;
		viewData.reorder_stock_level = httpData?.reorder_stock_level;
		viewData.request_to_remaining_qty = httpData?.request_to_remaining_qty;
		viewData.last_price = httpData?.last_price;
		viewData.outstanding_po_qty = httpData?.outstanding_po_qty;
		viewData.outstanding_pr_qty = httpData?.outstanding_pr_qty;
		viewData.po_number = httpData?.latest_purchase_order?.po_number;
		viewData.po_date = httpData?.latest_purchase_order?.created_at
			? formatLocalDate(httpData?.latest_purchase_order?.created_at, DAYJS_DATE_FORMAT)
			: "";
		viewData.erp_item_group_id = httpData?.erp_item_group_id;
		viewData.erp_active_status = httpData?.erp_active_status;
		viewData.erp_connect_unit = httpData?.erp_connect_unit;
		viewData.erp_item_code = httpData?.erp_item_code;
		viewData.erp_item_group_name = httpData?.erp_item_group_name;
		viewData.erp_item_name = httpData?.erp_item_name;
		viewData.erp_item_status = httpData?.erp_item_status;
		viewData.erp_material_type = httpData?.erp_material_type;
		viewData.erp_plant_id = httpData?.erp_plant_id;
		viewData.erp_sync_cost_status = httpData?.erp_sync_cost_status;
		viewData.erp_unit_cost = httpData?.erp_unit_cost;
		viewData.gl_id = httpData?.gl_id;
		viewData.gl_name = httpData?.gl_name;
		viewData.unit_du = httpData?.unit_du;
		viewData.unit_su = httpData?.unit_su;
		viewData.remaining_qty = httpData.remaining_qty;
		viewData.request_to_remaining_qty = httpData.request_to_remaining_qty;
		viewData.outstanding_tr_qty = httpData.outstanding_tr_qty;
		viewData.max_stock_level = httpData.max_stock_level;
		viewData.min_stock_level = httpData.min_stock_level;
		viewData.reorder_stock_level = httpData.reorder_stock_level;
		viewData.outstanding_po_qty = httpData.outstanding_po_qty;
		viewData.outstanding_pr_qty = httpData.outstanding_pr_qty;
		// viewData.vendor = VendorViewModel.mapFromHttpModel({} as any);
		viewData.location = httpData.location;
		viewData.inventory_item_supplier = httpData.inventory_item_supplier
			? httpData.inventory_item_supplier.map(element => InventoryItemSupplierViewModel.mapFromHttpModel(element))
			: [];
		return viewData;
	}
}

export class VendorViewModel {
	id: number;
	vendor_id: string;
	vendor_name: string;
	vendor_name_local: string;
	tax_payer_number: string;
	company_registration_number: string;
	// business_category: IBusinessCategory;
	company_remark: ICompanyRemark;
	email: string;
	telephone_number: string;
	fax_number: string;
	supplier_note: string;
	website: string;
	mobile_phone: string;
	// location: IEnumV2;
	is_active: number;
	company_address_line1: string;
	company_address_line2: string;
	create_date: string;
	bank_name: string;
	account_number: string;
	payment_method: EnumV2ViewModel[];
	// vat_type: IEnumV2;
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
	// vendor_principal: IVendorPrincipal[];
	// vendor_manufacturer: IVendorManufacturer[];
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
	vat_type: EnumV2ViewModel | null;
	// primary_contact_info: IContactInfo;

	static mapFromHttpModel(httpData: IVendor): VendorViewModel {
		const viewData: VendorViewModel = new VendorViewModel();

		viewData.id = httpData.id;
		viewData.vendor_id = httpData.vendor_id;
		viewData.vendor_name = httpData.vendor_name;
		viewData.vendor_name_local = httpData.vendor_name_local;
		viewData.tax_payer_number = httpData.tax_payer_number;
		viewData.company_registration_number = httpData.company_registration_number;
		viewData.email = httpData.email;
		viewData.telephone_number = httpData.telephone_number;
		viewData.fax_number = httpData.fax_number;
		viewData.supplier_note = httpData.supplier_note;
		viewData.website = httpData.website;
		viewData.mobile_phone = httpData.mobile_phone;
		viewData.is_active = httpData.is_active;
		viewData.company_address_line1 = httpData.company_address_line1;
		viewData.company_address_line2 = httpData.company_address_line2;
		viewData.create_date = httpData.create_date;
		viewData.bank_name = httpData.bank_name;
		viewData.account_number = httpData.account_number;
		viewData.term_of_payment = httpData.term_of_payment;
		viewData.default_days = httpData.default_days;
		viewData.minimum_amount = httpData.minimum_amount;
		viewData.discount_rate_per_bill = httpData.discount_rate_per_bill;
		viewData.minimum_amount_status = httpData.minimum_amount_status;
		viewData.discount_rate_per_bill_status = httpData.discount_rate_per_bill_status;
		viewData.alert_setting = httpData.alert_setting;
		viewData.alert_message = httpData.alert_message;
		viewData.company_status = httpData.company_status;
		viewData.erp_supplier_code = httpData.erp_supplier_code;
		viewData.customer_id = httpData.customer_id;
		viewData.reference_code = httpData.reference_code;
		viewData.main_field = httpData.main_field;
		viewData.country_name = httpData.country_name;
		viewData.postal_code_name = httpData.postal_code_name;
		viewData.district_name = httpData.district_name;
		viewData.province_name = httpData.province_name;
		viewData.sub_district_name = httpData.sub_district_name;
		viewData.country_uuid = httpData.country_uuid;
		viewData.postal_code_uuid = httpData.postal_code_uuid;
		viewData.district_uuid = httpData.district_uuid;
		viewData.province_uuid = httpData.province_uuid;
		viewData.sub_district_uuid = httpData.sub_district_uuid;
		viewData.vat_type = httpData.vat_type ? EnumV2ViewModel.mapFromHttpModel(httpData.vat_type) : null;
		viewData.payment_method = httpData.payment_method
			? httpData.payment_method.map(element => EnumV2ViewModel.mapFromHttpModel(element))
			: [];
		viewData.company_remark = httpData.company_remark;

		return viewData;
	}
}

export class InventoryPurchaseHistoryViewModel {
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

	static mapFromHttpModel(httpData: IInventoryPurchaseHistory) {
		const viewData = new InventoryPurchaseHistoryViewModel();
		viewData.po_no = httpData.po_no;
		viewData.po_date = httpData.po_date;
		viewData.receive_no = httpData.receive_no;
		viewData.receive_date = httpData.receive_date;
		viewData.vendor_name = httpData.vendor_name;
		viewData.vendor_id = httpData.vendor_id;
		viewData.vendor_code = httpData.vendor_code;
		viewData.batch_no = httpData.batch_no;
		viewData.expire_date = httpData.expire_date;
		viewData.unit = httpData.unit;
		viewData.qty = httpData.qty;
		viewData.item_cost = httpData.item_cost;
		viewData.price_per_unit = httpData.price_per_unit;
		viewData.amount = httpData.amount;
		viewData.free_item = httpData.free_item;

		return viewData;
	}
}

export class InventoryDispenseHistoryViewModel {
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

	static mapFromHttpModel(httpData: IInventoryDispenseHistory): InventoryDispenseHistoryViewModel {
		const viewData = new InventoryDispenseHistoryViewModel();

		viewData.dispense_date = httpData.dispense_date;
		viewData.dispense_time = httpData.dispense_time;
		viewData.patient_id = httpData.patient_id;
		viewData.vn_an = httpData.vn_an;
		viewData.patient_name = httpData.patient_name;
		viewData.address = httpData.address;
		viewData.telephone_no = httpData.telephone_no;
		viewData.batch_no = httpData.batch_no;
		viewData.expire_date = httpData.expire_date;
		viewData.dispense_qty = httpData.dispense_qty;
		viewData.prescription_note = httpData.prescription_note;
		viewData.ordering_doctor = httpData.ordering_doctor;
		viewData.department = httpData.department;
		viewData.station = httpData.station;
		viewData.selling_price = httpData.selling_price;
		viewData.payment_type = httpData.payment_type;
		viewData.note = httpData.note;

		return viewData;
	}
}
