import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterSupplierVendor } from "../interfaces/http/IInventoryMasterSupplierVendor";

import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterBusinessCategoryViewModel } from "./inventory-master-business-category.view";
import { InventoryMasterCompanyRemarkViewModel } from "./inventory-master-company-remark";
import { InventoryMasterCompanyTypeViewModel } from "./inventory-master-company-type.view";
import {
	InventoryMasterManufacturerViewModel,
	InventoryMasterPrincipleViewModel
} from "./inventory-master-vendor-principle-manufacturer.view";

export class InventoryMasterSupplierVendorViewModel extends ConcurrencyRequestV2 {
	vendor_id: string;
	vendor_name: string;
	vendor_name_local: string;
	tax_payer_number: string;
	company_registration_number: string;
	email: string;
	telephone_number: string;
	fax_number: string;
	supplier_note: string;
	website: string;
	mobile_phone: string;
	location: EnumV2ViewModel;

	create_date: string;
	bank_name: string;
	account_number: string;
	payment_method: EnumV2ViewModel[];
	vat_type: EnumV2ViewModel;
	term_of_payment: string;
	default_days: number;
	minimum_amount: number | null;
	discount_rate_per_bill: number | null;
	minimum_amount_status: number;
	discount_rate_per_bill_status: number;
	alert_setting: number;
	alert_message: string;
	company_status: boolean;
	erp_supplier_code: string;
	customer_id: string;
	reference_code: string;
	main_field: string;

	company_address_line1: string;
	company_address_line2: string;
	country_name: string;
	country_uuid: string;
	postal_code_name: string;
	postal_code_uuid: string;
	province_name: string;
	province_uuid: string;
	district_name: string;
	district_uuid: string;
	sub_district_name: string;
	sub_district_uuid: string;

	company_remark: InventoryMasterCompanyRemarkViewModel;
	company_type: InventoryMasterCompanyTypeViewModel;
	business_category: InventoryMasterBusinessCategoryViewModel;
	vendor_manufacturer: any[];
	vendor_principle: any[];

	static mapFromHttpModel(httpData: IInventoryMasterSupplierVendor): InventoryMasterSupplierVendorViewModel {
		const viewData = new InventoryMasterSupplierVendorViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.vendor_id = httpData.vendor_id;
		viewData.vendor_name = httpData.vendor_name;
		viewData.vendor_name_local = httpData.vendor_name_local;

		viewData.company_registration_number = httpData.company_registration_number;
		viewData.company_type = InventoryMasterCompanyTypeViewModel.mapFromHttpModel(httpData.company_type ?? {}) ?? "";
		viewData.business_category =
			InventoryMasterBusinessCategoryViewModel.mapFromHttpModel(httpData.business_category ?? {}) ?? "";
		viewData.tax_payer_number = httpData.tax_payer_number;
		viewData.email = httpData.email;
		viewData.website = httpData.website;
		viewData.telephone_number = httpData.telephone_number;
		viewData.mobile_phone = httpData.mobile_phone;
		viewData.fax_number = httpData.fax_number;
		viewData.location = EnumV2ViewModel.mapFromHttpModel(httpData.location ?? {}) ?? "";
		viewData.vat_type = EnumV2ViewModel.mapFromHttpModel(httpData.vat_type ?? {}) ?? "";
		viewData.supplier_note = httpData.supplier_note;
		viewData.company_address_line1 = httpData.company_address_line1;
		viewData.company_address_line2 = httpData.company_address_line2;
		viewData.country_name = httpData.country_name;
		viewData.country_uuid = httpData.country_uuid;
		viewData.postal_code_name = httpData.postal_code_name;
		viewData.postal_code_uuid = httpData.postal_code_uuid;
		viewData.province_name = httpData.province_name;
		viewData.province_uuid = httpData.province_uuid;
		viewData.district_name = httpData.district_name;
		viewData.district_uuid = httpData.district_uuid;
		viewData.sub_district_name = httpData.sub_district_name;
		viewData.sub_district_uuid = httpData.sub_district_uuid;
		viewData.company_status = !!httpData.company_status;
		viewData.create_date = httpData.create_date;
		viewData.reference_code = httpData.reference_code;
		viewData.company_remark =
			InventoryMasterCompanyRemarkViewModel.mapFromHttpModel(httpData.company_remark ?? {}) ?? "";
		viewData.erp_supplier_code = httpData.erp_supplier_code;
		viewData.main_field = httpData.main_field;
		viewData.customer_id = httpData.customer_id;

		const principles = InventoryMasterPrincipleViewModel.mapFromHttpModel(httpData);
		const manufacturers = InventoryMasterManufacturerViewModel.mapFromHttpModel(httpData);

		viewData.vendor_manufacturer = manufacturers;
		viewData.vendor_principle = principles;
		viewData.payment_method = httpData.payment_method.map(element => EnumV2ViewModel.mapFromHttpModel(element));

		return viewData;
	}
}
