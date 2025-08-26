import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { IInventoryMasterBusinessCategory } from "./IInventoryMasterBusinessCategory";
import { IInventoryMasterCompanyRemark } from "./IInventoryMasterCompanyRemark";
import { IInventoryMasterCompanyType } from "./IInventoryMasterCompanyType";

export interface IInventoryMasterSupplierVendor extends IConcurrencyRequestV2 {
	id: number;
	vendor_id: string;
	vendor_name: string;
	vendor_name_local: string;
	tax_payer_number: string;
	vendor_type: IEnumV2;
	company_registration_number: string;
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
	create_date: string;
	bank_name: string;
	account_number: string;
	payment_method: IEnumV2[];
	vat_type: IEnumV2;
	term_of_payment: string;
	default_days: number;
	minimum_amount: number | null;
	discount_rate_per_bill: number | null;
	minimum_amount_status: number;
	discount_rate_per_bill_status: number;
	alert_setting: number;
	alert_message: string;
	company_status: number;
	erp_supplier_code: string;
	customer_id: string;
	reference_code: string;
	main_field: string;

	company_remark: IInventoryMasterCompanyRemark;
	company_type: IInventoryMasterCompanyType;
	business_category: IInventoryMasterBusinessCategory;
	vendor_manufacturer: IVendorManufacturer[];
	vendor_principle: IVendorPrinciple[];
}
export interface IVendorPrinciple extends IConcurrencyRequestV2 {
	id: number;
	principle_id: number | null;
	principle_name: string | null;
	principle_contact_person: string | null;
}

export interface IVendorManufacturer extends IConcurrencyRequestV2 {
	id: number;
	manufacturer_id: number | null;
	manufacturer_name: string | null;
	manufacturer_contact_person: string | null;
}
