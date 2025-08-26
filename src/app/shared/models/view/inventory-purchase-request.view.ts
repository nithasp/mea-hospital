import { IChipSet } from "@ui/chips/chips.interfaces";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumV2 } from "../interfaces/base/IEnumV2";
import { IInventoryPurchaseRequest, IPurchaseRequestItem } from "../interfaces/http/IInventoryPurchaseRequest";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";
import {
	IInventoryItemsSupplierData,
	IPromotionCriteria,
	IVendor
} from "../interfaces/http/IInventoryMasterInventoryItem";
import { InventoryMasterInventoryItemViewModel, VendorViewModel } from "./inventory-master-inventory-item.view";
import { AttachmentV2ViewModel } from "./attachementv2.view";
import { CorpCatalogUnitViewModel } from "./corp-catalog-unit.view";
import { InventoryMasterSupplierVendorViewModel } from "./inventory-master-vendor.view";
import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterCompanyRemarkViewModel } from "./inventory-master-company-remark";
import { UnitViewModel } from "./unit.view";
import { InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel } from "./inventory-master-supplier-management-item-list-inventory-item-details.view";
import { ConcurrencyRequestV2ViewModel } from "./concurrency-request-v-2.view";

export class InventoryPurchaseRequestViewModel extends ConcurrencyRequestV2 {
	pr_no: string;
	priority_data: IEnumV2;
	priority: number;
	priority_name: string;
	pr_text: string[];
	inventory_types: IChipSet[];
	pr_notes: string;
	pr_status_data: IEnumV2;
	pr_status: string;
	pr_type_data: IEnumV2;
	pr_type_id: number;
	budget_type: string;
	budget_sub_type: string;
	pr_document: number;
	pr_document_detail: AttachmentV2ViewModel;
	pr_document_type: string;
	item_type: number;
	item_type_name: string;
	po_no: string;
	cancel_note: string;
	pr_date: string;
	purchase_request_items: InventoryPurchaseRequestItemListViewModel[];

	static mapFromHttpModel(httpData: IInventoryPurchaseRequest): InventoryPurchaseRequestViewModel {
		const viewData = new InventoryPurchaseRequestViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.pr_no = httpData?.pr_no;
		viewData.priority_name = httpData?.priority?.name;
		viewData.priority = httpData?.priority?.id;
		viewData.priority_data = httpData?.priority;
		viewData.pr_text = httpData?.purchase_request_items?.map(
			item => `${item?.inventory_item_name ?? "-"} x ${item?.required_qty ?? "-"}`
		);
		viewData.inventory_types =
			httpData?.inventory_types.map(item => {
				return { id: item?.id, value: item?.name };
			}) ?? [];
		viewData.pr_notes = httpData?.pr_note;
		viewData.pr_status_data = httpData?.pr_status;
		viewData.pr_status = httpData?.pr_status?.name;
		viewData.pr_type_data = httpData?.pr_type;
		viewData.pr_type_id = httpData?.pr_type?.id;
		viewData.budget_type = httpData?.budget_type;
		viewData.budget_sub_type = httpData?.budget_sub_type;
		viewData.cancel_note = httpData?.cancel_note;
		viewData.pr_document = httpData?.document?.id;
		viewData.pr_document_detail = httpData?.document
			? AttachmentV2ViewModel.mapFromHttpModel(httpData?.document)
			: httpData?.document;
		viewData.pr_document_type = httpData?.document ? httpData?.document?.original_file_name?.split(".")[1] : "";
		viewData.item_type = httpData?.item_freshness?.id;
		viewData.item_type_name = httpData?.item_freshness?.name;
		viewData.po_no = httpData?.po_no;
		viewData.pr_date = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, HH:mm") : "";
		viewData.purchase_request_items =
			httpData?.purchase_request_items?.map(item => InventoryPurchaseRequestItemListViewModel.mapFromHttpModel(item)) ??
			[];

		return viewData;
	}
}

export class InventoryPurchaseRequestItemListViewModel extends ConcurrencyRequestV2 {
	note: string;
	inventory_item_name: string;
	inventory_item_id: string;
	inventory_item_info: InventoryMasterInventoryItemViewModel;
	required_qty: number;
	vat_type: IEnumV2;
	vendor: IVendor;
	vendor_id: string;
	vendor_name: string;
	unit_du: CorpCatalogUnitViewModel | null;
	unit_price: number;
	vat_charges: number;
	inventory_type: IEnumV2;
	inventory_item_supplier: InventoryItemSupplierViewModel | null;
	promotion_discount_percent: number | null;
	promotion_discount_minimum_amount: number | null;
	promotion_free_item_minimum_quantity: number | null;

	static mapFromHttpModel(httpData: IPurchaseRequestItem): InventoryPurchaseRequestItemListViewModel {
		const viewData = new InventoryPurchaseRequestItemListViewModel();
		viewData.id = httpData?.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.note = httpData?.note;
		viewData.inventory_item_info = httpData?.inventory_item_info
			? InventoryMasterInventoryItemViewModel.mapFromHttpModel(httpData?.inventory_item_info)
			: new InventoryMasterInventoryItemViewModel();
		viewData.required_qty = httpData?.required_qty;
		viewData.vat_type = httpData?.vat_type;
		viewData.vendor = httpData?.vendor;
		viewData.vendor_name = httpData?.vendor_name;
		viewData.unit_du = httpData?.unit_du ? CorpCatalogUnitViewModel.mapFromHttpModel(httpData?.unit_du) : null;
		viewData.unit_price = httpData?.unit_price;
		viewData.inventory_type = httpData?.inventory_type;
		viewData.inventory_item_name = httpData?.inventory_item_name;
		viewData.inventory_item_id = httpData?.inventory_item_id;
		viewData.vendor_id = httpData?.vendor_id;
		viewData.vat_charges = httpData?.vat_charges;
		viewData.inventory_item_supplier = httpData?.inventory_item_supplier
			? InventoryItemSupplierViewModel.mapFromHttpModel(httpData?.inventory_item_supplier)
			: null;

		const discountPromotion = viewData.inventory_item_supplier?.inventory_item_supplier_promotion_criteria.find(
			element => element.discount_rate
		);
		const freeItemPromotion = viewData.inventory_item_supplier?.inventory_item_supplier_promotion_criteria.find(
			element => element.minimum_quantity
		);

		viewData.promotion_discount_percent = discountPromotion?.discount_rate ?? null;
		viewData.promotion_discount_minimum_amount = discountPromotion?.minimum_value
			? Number(discountPromotion?.minimum_value)
			: null;
		viewData.promotion_free_item_minimum_quantity = freeItemPromotion?.minimum_quantity
			? Number(freeItemPromotion?.minimum_quantity)
			: null;

		return viewData;
	}

	static mapFromInventoryMasterInventoryItemViewModel(
		supplierData: InventoryItemSupplierViewModel,
		httpData: InventoryMasterInventoryItemViewModel,
		vatPercent: number
	): InventoryPurchaseRequestItemListViewModel {
		const viewData = new InventoryPurchaseRequestItemListViewModel();

		viewData.id = httpData?.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.note = httpData?.note;
		viewData.inventory_item_info = httpData;
		viewData.required_qty = 0;
		viewData.vat_type = supplierData.vendor_id?.vat_type! as any;
		viewData.vendor = supplierData.vendor_id?.id! as any;
		viewData.vendor_name = supplierData.vendor_id?.vendor_name!;
		viewData.unit_du = httpData?.dispensing_unit as any;
		viewData.unit_price = supplierData.price_unit ?? 0;
		viewData.inventory_type = httpData?.inventory_type;
		viewData.inventory_item_name = httpData?.item_name!;
		viewData.inventory_item_id = httpData?.item_id;
		viewData.vendor_id = supplierData.vendor_id?.vendor_id!;
		viewData.vat_charges = vatPercent;
		viewData.inventory_item_supplier = supplierData;

		const discountPromotion = viewData.inventory_item_supplier?.inventory_item_supplier_promotion_criteria.find(
			element => element.discount_rate
		);
		const freeItemPromotion = viewData.inventory_item_supplier?.inventory_item_supplier_promotion_criteria.find(
			element => element.minimum_quantity
		);

		viewData.promotion_discount_percent = discountPromotion?.discount_rate ?? null;
		viewData.promotion_discount_minimum_amount = discountPromotion?.minimum_value
			? Number(discountPromotion?.minimum_value)
			: null;
		viewData.promotion_free_item_minimum_quantity = freeItemPromotion?.minimum_quantity
			? Number(freeItemPromotion?.minimum_quantity)
			: null;

		return viewData;
	}
}

export class InventoryItemSupplierViewModel extends ConcurrencyRequestV2 {
	vendor_id: VendorViewModel | null;
	vendor_name: string;
	primary_vendor_status: number;
	purchasing_item_id: unknown | null;
	purchasing_item_name: string | null;
	tmptpu: unknown | null;
	vat_type: EnumV2ViewModel | null;
	company_remark: InventoryMasterCompanyRemarkViewModel | null;
	// vendor_contact_person: any;
	delivery_days: string;
	stock_keeping_unit: UnitViewModel | null;
	sku_to_du: string;
	purchase_price: number;
	price_unit: number;
	inventory_item_supplier_promotion_criteria: IPromotionCriteria[];
	file_upload: unknown | null;
	principal_supplier_id: unknown | null;
	principal_name: string | null;
	principal_contact_person: unknown | null;
	manufacturer_supplier_id: unknown | null;
	manufacturer_name: string | null;
	manufacture_contact_person: unknown | null;
	inventory_item_details: InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel;
	discount_rate_per_bill: string | null;
	discount_rate_per_bill_status: number;

	static mapFromHttpModel(httpData: IInventoryItemsSupplierData): InventoryItemSupplierViewModel {
		const viewData: InventoryItemSupplierViewModel = new InventoryItemSupplierViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.vendor_id = httpData.vendor_id ? VendorViewModel.mapFromHttpModel(httpData.vendor_id) : null;
		viewData.vendor_name = httpData.vendor_name;
		viewData.primary_vendor_status = httpData.primary_vendor_status;
		viewData.purchasing_item_id = httpData.purchasing_item_id;
		viewData.purchasing_item_name = httpData.purchasing_item_name;
		viewData.tmptpu = httpData.tmptpu;
		viewData.vat_type = httpData.vat_type ? EnumV2ViewModel.mapFromHttpModel(httpData.vat_type) : null;
		viewData.company_remark = httpData.company_remark
			? InventoryMasterCompanyRemarkViewModel.mapFromHttpModel(httpData.company_remark as any)
			: null;
		// viewData.vendor_contact_person = httpData.vendor_contact_person;
		viewData.delivery_days = httpData.delivery_days;
		viewData.stock_keeping_unit = httpData.stock_keeping_unit
			? UnitViewModel.mapFromHttpModel(httpData.stock_keeping_unit)
			: null;
		viewData.sku_to_du = httpData.sku_to_du?.toString();
		viewData.purchase_price = httpData.purchase_price;
		viewData.price_unit = httpData.price_unit;
		viewData.inventory_item_supplier_promotion_criteria = httpData.inventory_item_supplier_promotion_criteria || [];
		viewData.file_upload = httpData.file_upload;
		viewData.principal_supplier_id = httpData.principal_supplier_id;
		viewData.principal_name = httpData.principal_name;
		viewData.principal_contact_person = httpData.principal_contact_person;
		viewData.manufacturer_supplier_id = httpData.manufacturer_supplier_id;
		viewData.manufacturer_name = httpData.manufacturer_name;
		viewData.manufacture_contact_person = httpData.manufacture_contact_person;
		viewData.inventory_item_details =
			InventoryMasterSupplierManagementItemListInventoryItemDetailsViewModel.mapFromHttpModel(
				httpData.inventory_item_details
			);
		viewData.discount_rate_per_bill = httpData.vendor_id?.discount_rate_per_bill;
		viewData.discount_rate_per_bill_status = httpData.vendor_id?.discount_rate_per_bill_status;

		return { ...viewData, ...concurrencyData };
	}
}
