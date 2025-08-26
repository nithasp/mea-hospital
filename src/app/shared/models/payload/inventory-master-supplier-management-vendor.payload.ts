import { formatDate } from "@shared/functions/date.functions";

import { InventoryMasterSupplierManagementVendorFormModel } from "../forms/inventory-master-supplier-management-vendor.form";

export interface Principal {
	id: number | null;
	principal_id: number;
	principal_name: string;
	principal_contact_person_id: number | null;
}

export interface Manufacturer {
	id: number | null;
	manufacturer_id: number;
	manufacturer_name: string;
	manufacturer_contact_person_id: number | null;
}

export class InventoryMasterSupplierManagementVendorPayload {
	id?: number | null;
	vendor_id: string | null;
	vendor_name: string | null;
	company_registration_number: string | null;
	email: string | null;
	telephone_number: string | null;
	fax_number: string | null;
	supplier_note: string | null;
	vendor_name_local: string | null;
	company_type: number | null;
	taxpayer_number: string | null;
	website: string | null;
	mobile_phone: string | null;
	location: number | undefined;
	company_address1: string | null;
	company_address2: string | null;
	country_uuid: string | null;
	country_name: string | null;
	postal_code_uuid: string | null;
	postal_code_name: string | null;
	province_uuid: string | null;
	province_name: string | null;
	district_uuid: string | null;
	district_name: string | null;
	sub_district_uuid: string | null;
	sub_district_name: string | null;
	bank_name: string | null;
	account_number: string | null;
	vat_type: number | undefined;
	term_of_payment: string | null;
	default_days: number | undefined;
	minimum_amount: number | undefined;
	discount_rate_per_bill: number | undefined;
	minimum_amount_status: number | undefined;
	discount_rate_per_bill_status: number | undefined;
	create_date: string | null;
	alert_setting: number | undefined;
	alert_message: string | null;
	company_status: number | undefined;
	erp_supplier_code: string | null;
	customer_id: string | null;
	reference_code: string | null;
	main_field: string | null;

	payment_methods: number[];
	business_category: number | null;
	company_remark: number | undefined;

	principal: Principal[] | null;
	manufacturer: Manufacturer[] | null;

	is_duplicate?: number;

	static mapFromFormModel(
		formData: InventoryMasterSupplierManagementVendorFormModel,
		edit?: boolean
	): InventoryMasterSupplierManagementVendorPayload {
		const payload = new InventoryMasterSupplierManagementVendorPayload();

		if (formData.id) payload.id = formData.id;
		/// Basic Info
		payload.vendor_id = formData.vendor_id ?? "";
		payload.vendor_name = formData.vendor_name ?? "";
		payload.vendor_name_local = formData.vendor_name_local ?? "";
		payload.company_registration_number = formData.company_registration_number ?? "";
		payload.company_type = formData.company_type;
		payload.business_category = formData.business_category;
		payload.taxpayer_number = formData.taxpayer_number ?? "";
		payload.email = formData.email ?? "";
		payload.website = formData.website ?? "";
		payload.telephone_number = formData.telephone_number ?? "";
		payload.mobile_phone = formData.mobile_phone ?? "";
		payload.fax_number = formData.fax_number ?? "";
		payload.location = formData.location ?? undefined;
		payload.supplier_note = formData.supplier_note ?? "";
		/// Account Detail
		payload.bank_name = formData.bank_name ?? "";
		payload.payment_methods = formData.paymentmethods;
		payload.account_number = formData.account_number ?? "";
		payload.term_of_payment = formData.term_of_payment ?? "";
		payload.vat_type = formData.vat_type ?? undefined;
		payload.default_days = formData.default_days ?? undefined;
		payload.minimum_amount_status = formData.minimum_amount_status ? 1 : 0;
		payload.minimum_amount = formData.minimum_amount ?? undefined;
		payload.discount_rate_per_bill_status = formData.discount_rate_per_bill_status ? 1 : 0;
		payload.discount_rate_per_bill = formData.discount_rate_per_bill ?? undefined;
		payload.alert_setting = formData.alert_setting ? 1 : 0;
		payload.alert_message = formData.alert_message ?? "";
		/// Company
		payload.company_status = formData.company_status ? 1 : 0;
		payload.create_date = formData.create_date ? formatDate(formData.create_date, "DD-MM-YYYY") : null;
		payload.reference_code = formData.reference_code ?? "";
		payload.company_remark = formData.company_remark ?? undefined;
		payload.erp_supplier_code = formData.erp_supplier_code ?? "";
		payload.main_field = formData.main_field ?? "";
		payload.customer_id = formData.customer_id ?? "";
		/// principal & manufacturer
		const mapPrincipalData = (principals: Principal[], edit: boolean): Principal[] =>
			principals.map(principal => ({
				id: principal.id || null,
				principal_id: principal.principal_id,
				principal_name: principal.principal_name,
				principal_contact_person_id: principal.principal_contact_person_id
			}));

		const mapManufacturerData = (manufacturers: Manufacturer[], edit: boolean): Manufacturer[] =>
			manufacturers.map(manufacturer => ({
				id: manufacturer.id || null,
				manufacturer_id: manufacturer.manufacturer_id,
				manufacturer_name: manufacturer.manufacturer_name,
				manufacturer_contact_person_id: manufacturer.manufacturer_contact_person_id
			}));

		payload.principal = formData.principal.length ? mapPrincipalData(formData.principal, !!edit) : [];
		payload.manufacturer = formData.manufacturer.length ? mapManufacturerData(formData.manufacturer, !!edit) : [];

		return payload;
	}

	/// Company Addresss
	static mapAddressFromFormModel(
		payload: InventoryMasterSupplierManagementVendorPayload,
		formData: any
	): InventoryMasterSupplierManagementVendorPayload {
		payload.company_address1 = formData.address_line_one;
		payload.company_address2 = formData.address_line_two;
		payload.country_name = formData.country;
		payload.country_uuid = formData.country_uuid;
		payload.postal_code_name = formData.postal_code_uuid ? formData.postal_code : "";
		payload.postal_code_uuid = formData.postal_code_uuid;
		payload.province_name = formData.province;
		payload.province_uuid = formData.province_uuid;
		payload.district_name = formData.district;
		payload.district_uuid = formData.district_uuid;
		payload.sub_district_name = formData.sub_district;
		payload.sub_district_uuid = formData.sub_district_uuid;

		return payload;
	}
}
