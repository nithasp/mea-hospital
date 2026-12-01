import { formatDate } from "@shared/functions";
import { InventoryMasterSupplierFormModel } from "../forms/inventory-master-supplier.form";
import { AddressV2FormModel } from "../forms/addressv2.form";

export class InventoryMasterSupplierPayload {
	id?: number;
	supplier_id: string;
	supplier_name: string;
	supplier_name_local: string;
	supplier_type: number;
	company_registration_no: number;
	company_type: number;
	business_category: number;
	tax_payer_number: string;
	email: string;
	website: string;
	telephone_number: string;
	mobile_phone_number: string;
	fax_number: string;
	location: number;
	supplier_note: string;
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
	company_status: number;
	create_date: string;
	reference_code: string;
	company_remark: number;
	erp_supplier_code: string;
	main_field: string;
	customer_id: string;
  is_duplicate?: number;
  
	static mapFromFormModel(formData: InventoryMasterSupplierFormModel): InventoryMasterSupplierPayload {
		const payload = new InventoryMasterSupplierPayload();

		if (formData.id) payload.id = formData.id;

		payload.supplier_id = formData.supplier_id;
		payload.supplier_name = formData.supplier_name;
		payload.supplier_name_local = formData.supplier_name_local;
		payload.supplier_type = formData.supplier_type;
		payload.company_registration_no = formData.company_registration_no;
		payload.company_type = formData.company_type;
		payload.business_category = formData.business_category;
		payload.tax_payer_number = formData.tax_payer_number;
		payload.email = formData.email;
		payload.website = formData.website;
		payload.telephone_number = formData.telephone_number;
		payload.mobile_phone_number = formData.mobile_phone_number;
		payload.fax_number = formData.fax_number;
		payload.location = formData.location;
		payload.supplier_note = formData.supplier_note;
		payload.company_status = Number(formData.company_status);
		payload.create_date = formatDate(formData.create_date, "DD-MM-YYYY");
		payload.reference_code = formData.reference_code;
		payload.company_remark = formData.company_remark;
		payload.erp_supplier_code = formData.erp_supplier_code;
		payload.main_field = formData.main_field;
		payload.customer_id = formData.customer_id;

		return payload;
	}

	static mapAddressFromFormModel(
		payload: InventoryMasterSupplierPayload,
		formData: any
	): InventoryMasterSupplierPayload {

		payload.company_address_line1 = formData.address_line_one;
		payload.company_address_line2 = formData.address_line_two;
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
