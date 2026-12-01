import { FormControl, Validators } from "@angular/forms";
import { EMAIL_PATTERN, FAX_NUMBER, MOBILE_NUMBER, URL_PATTERN } from "@shared/constants/regexp";
import { getCurrentDateTime, parseDate } from "@shared/functions";

import { InventoryMasterSupplierViewModel } from "../view/inventory-master-supplier.view";

import { AddressV2FormModel } from "./addressv2.form";

interface IInventoryMasterSupplierForm {
	id: FormControl<number | null> | number | null;
	supplier_id: FormControl<string | null>;
	supplier_name: FormControl<string | null>;
	supplier_name_local: FormControl<string | null>;
	supplier_type: FormControl<number | null>;
	company_registration_no: FormControl<number | null>;
	company_type: FormControl<number | null>;
	business_category: FormControl<number | null>;
	tax_payer_number: FormControl<string | null>;
	email: FormControl<string | null>;
	website: FormControl<string | null>;
	telephone_number: FormControl<string | null>;
	mobile_phone_number: FormControl<string | null>;
	fax_number: FormControl<string | null>;
	location: FormControl<number | null>;
	supplier_note: FormControl<string | null>;
	address_line_one: FormControl<string | null>;
	address_line_two: FormControl<string | null>;
	country: FormControl<string | null>;
	country_uuid: FormControl<string | null>;
	postal_code: FormControl<string | null>;
	postal_code_uuid: FormControl<string | null>;
	province: FormControl<string | null>;
	province_uuid: FormControl<string | null>;
	district: FormControl<string | null>;
	district_uuid: FormControl<string | null>;
	sub_district: FormControl<string | null>;
	sub_district_uuid: FormControl<string | null>;
	company_status: FormControl<boolean | null>;
	create_date: FormControl<string | null>;
	reference_code: FormControl<string | null>;
	company_remark: FormControl<number | null>;
	erp_supplier_code: FormControl<string | null>;
	main_field: FormControl<string | null>;
	customer_id: FormControl<string | null>;
}

export class InventoryMasterSupplierForm implements IInventoryMasterSupplierForm {
	id = new FormControl<number | null>(null);
	supplier_id = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	supplier_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	supplier_name_local = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	supplier_type = new FormControl<number | null>(null);
	company_registration_no = new FormControl<number | null>(null);
	company_type = new FormControl<number | null>(null);
	business_category = new FormControl<number | null>(null);
	tax_payer_number = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null, [Validators.email, Validators.pattern(EMAIL_PATTERN)]);
	website = new FormControl<string | null>(null, [Validators.pattern(URL_PATTERN)]);
	telephone_number = new FormControl<string | null>(null, [Validators.pattern(FAX_NUMBER)]);
	mobile_phone_number = new FormControl<string | null>(null, [Validators.pattern(MOBILE_NUMBER)]);
	fax_number = new FormControl<string | null>(null, [Validators.pattern(FAX_NUMBER)]);
	location = new FormControl<number | null>(null);
	supplier_note = new FormControl<string | null>(null);
	address_line_one = new FormControl<string | null>(null);
	address_line_two = new FormControl<string | null>(null);
	country = new FormControl<string | null>(null);
	country_uuid = new FormControl<string | null>(null);
	postal_code = new FormControl<string | null>(null);
	postal_code_uuid = new FormControl<string | null>(null);
	province = new FormControl<string | null>(null);
	province_uuid = new FormControl<string | null>(null);
	district = new FormControl<string | null>(null);
	district_uuid = new FormControl<string | null>(null);
	sub_district = new FormControl<string | null>(null);
	sub_district_uuid = new FormControl<string | null>(null);
	company_status = new FormControl<boolean | null>(true);
	create_date = new FormControl<string | null>(getCurrentDateTime("YYYY-MM-DD"), { validators: [Validators.required] });
	reference_code = new FormControl<string | null>(null);
	company_remark = new FormControl<number | null>(null);
	erp_supplier_code = new FormControl<string | null>(null);
	main_field = new FormControl<string | null>(null);
	customer_id = new FormControl<string | null>(null);
}

export class InventoryMasterSupplierFormModel {
	id: number;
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
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	postal_code: string;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	company_status: boolean;
	create_date: string;
	reference_code: string;
	company_remark: number;
	erp_supplier_code: string;
	main_field: string;
	customer_id: string;

	static mapFromViewModel(viewData: InventoryMasterSupplierViewModel): InventoryMasterSupplierFormModel {
		const formData = new InventoryMasterSupplierFormModel();

		formData.id = viewData.id;
		formData.supplier_id = viewData.supplier_id;
		formData.supplier_name = viewData.supplier_name;
		formData.supplier_name_local = viewData.supplier_name_local;
		formData.supplier_type = viewData.supplier_type.id;
		formData.company_registration_no = viewData.company_registration_no;
		formData.company_type = viewData.company_type.id;
		formData.business_category = viewData.business_category.id;
		formData.tax_payer_number = viewData.tax_payer_number;
		formData.email = viewData.email;
		formData.website = viewData.website;
		formData.telephone_number = viewData.telephone_number;
		formData.mobile_phone_number = viewData.mobile_phone_number;
		formData.fax_number = viewData.fax_number;
		formData.location = viewData.location.id;
		formData.supplier_note = viewData.supplier_note;
		formData.address_line_one = viewData.company_address_line1;
		formData.address_line_two = viewData.company_address_line2;
		formData.country = viewData.country_name;
		formData.country_uuid = viewData.country_uuid;
		formData.postal_code = viewData.postal_code_name;
		formData.postal_code_uuid = viewData.postal_code_uuid;
		formData.province = viewData.province_name;
		formData.province_uuid = viewData.province_uuid;
		formData.district = viewData.district_name;
		formData.district_uuid = viewData.district_uuid;
		formData.sub_district = viewData.sub_district_name;
		formData.sub_district_uuid = viewData.sub_district_uuid;
		formData.company_status = viewData.company_status;
		formData.create_date = parseDate(viewData.create_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.reference_code = viewData.reference_code;
		formData.company_remark = viewData.company_remark.id;
		formData.erp_supplier_code = viewData.erp_supplier_code;
		formData.main_field = viewData.main_field;
		formData.customer_id = viewData.customer_id;

		return formData;
	}

	static mapAddressFromViewModel(viewData: InventoryMasterSupplierViewModel): AddressV2FormModel {
		const formData = new AddressV2FormModel();

		formData.address_line_one = viewData.company_address_line1;
		formData.address_line_two = viewData.company_address_line2;
		formData.country = viewData.country_name;
		formData.country_uuid = viewData.country_uuid;
		formData.district = viewData.district_name;
		formData.district_uuid = viewData.district_uuid;
		formData.sub_district = viewData.sub_district_name;
		formData.sub_district_uuid = viewData.sub_district_uuid;
		formData.postal_code = viewData.postal_code_name;
		formData.postal_code_uuid = viewData.postal_code_uuid;
		formData.province = viewData.province_name;
		formData.province_uuid = viewData.province_uuid;

		return formData;
	}
}
