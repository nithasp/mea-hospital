import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { EMAIL_PATTERN, FAX_NUMBER, MOBILE_NUMBER, URL_PATTERN } from "@shared/constants/regexp";
import { getCurrentDateTime, parseDate } from "@shared/functions";

import { InventoryMasterSupplierVendorViewModel } from "../view/inventory-master-vendor.view";

import { AddressV2FormModel } from "./addressv2.form";

interface IInventoryMasterSupplierManagementVendorForm {
	id: FormControl<number | null>;
	vendor_id: FormControl<string | null>;
	vendor_name: FormControl<string | null>;
	company_registration_number: FormControl<string | null>;
	business_category: FormControl<number | null>;
	email: FormControl<string | null>;
	telephone_number: FormControl<string | null>;
	fax_number: FormControl<string | null>;
	supplier_note: FormControl<string | null>;
	vendor_name_local: FormControl<string | null>;
	company_type: FormControl<number | null>;
	taxpayer_number: FormControl<string | null>;
	website: FormControl<string | null>;
	mobile_phone: FormControl<string | null>;
	location: FormControl<number | null>;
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
	bank_name: FormControl<string | null>;
	account_number: FormControl<string | null>;
	vat_type: FormControl<number | null>;
	term_of_payment: FormControl<string | null>;
	default_days: FormControl<number | null>;
	minimum_amount: FormControl<number | null>;
	discount_rate_per_bill: FormControl<number | null>;
	minimum_amount_status: FormControl<boolean | null>;
	discount_rate_per_bill_status: FormControl<boolean | null>;
	create_date: FormControl<string | null>;
	alert_setting: FormControl<boolean | null>;
	alert_message: FormControl<string | null>;
	company_status: FormControl<boolean | null>;
	erp_supplier_code: FormControl<string | null>;
	customer_id: FormControl<string | null>;
	reference_code: FormControl<string | null>;
	company_remark: FormControl<number | null>;
	main_field: FormControl<string | null>;
	principal: FormArray<FormGroup<PrincipalForm>>;
	manufacturer: FormArray<FormGroup<ManufacturerForm>>;

	paymentmethods: FormControl<number[] | null> | number[] | null;
}

export class InventoryMasterSupplierManagementVendorForm implements IInventoryMasterSupplierManagementVendorForm {
	id = new FormControl<number | null>(null);
	vendor_id = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	vendor_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	company_registration_number = new FormControl<string | null>(null);
	business_category = new FormControl<number | null>(null);
	email = new FormControl<string | null>(null, [Validators.email, Validators.pattern(EMAIL_PATTERN)]);
	telephone_number = new FormControl<string | null>(null, [Validators.pattern(FAX_NUMBER)]);
	fax_number = new FormControl<string | null>(null, [Validators.pattern(FAX_NUMBER)]);
	supplier_note = new FormControl<string | null>(null);
	vendor_name_local = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	company_type = new FormControl<number | null>(null);
	taxpayer_number = new FormControl<string | null>(null);
	website = new FormControl<string | null>(null, [Validators.pattern(URL_PATTERN)]);
	mobile_phone = new FormControl<string | null>(null, [Validators.pattern(MOBILE_NUMBER)]);
	location = new FormControl<number | null>(null);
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
	bank_name = new FormControl<string | null>(null);
	account_number = new FormControl<string | null>(null);
	vat_type = new FormControl<number | null>(null);
	term_of_payment = new FormControl<string | null>(null);
	default_days = new FormControl<number | null>(90);
	minimum_amount = new FormControl<number | null>(null);
	discount_rate_per_bill = new FormControl<number | null>(null);
	minimum_amount_status = new FormControl<boolean | null>(null);
	discount_rate_per_bill_status = new FormControl<boolean | null>(null);
	create_date = new FormControl<string | null>(getCurrentDateTime("YYYY-MM-DD"), { validators: [Validators.required] });
	alert_setting = new FormControl<boolean | null>(null);
	alert_message = new FormControl<string | null>(null);
	company_status = new FormControl<boolean | null>(true);
	erp_supplier_code = new FormControl<string | null>(null);
	customer_id = new FormControl<string | null>(null);
	reference_code = new FormControl<string | null>(null);
	company_remark = new FormControl<number | null>(null);
	main_field = new FormControl<string | null>(null);
	principal = new FormArray<FormGroup<PrincipalForm>>([]);
	manufacturer = new FormArray<FormGroup<ManufacturerForm>>([]);

	paymentmethods = new FormControl<number[] | null>([], {});
}

export class InventoryMasterSupplierManagementVendorFormModel {
	id: number | null;
	vendor_id: string | null;
	vendor_name: string | null;
	company_registration_number: string | null;
	business_category: number | null;
	email: string | null;
	telephone_number: string | null;
	fax_number: string | null;
	supplier_note: string | null;
	vendor_name_local: string | null;
	company_type: number | null;
	taxpayer_number: string | null;
	website: string | null;
	mobile_phone: string | null;
	location: number | null;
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
	bank_name: string | null;
	account_number: string | null;
	vat_type: number | null;
	term_of_payment: string | null;
	default_days: number | null;
	minimum_amount: number | null;
	discount_rate_per_bill: number | null;
	minimum_amount_status: boolean | null;
	discount_rate_per_bill_status: boolean | null;
	create_date: string | null;
	alert_setting: boolean | null;
	alert_message: string | null;
	company_status: boolean | null;
	erp_supplier_code: string | null;
	customer_id: string | null;
	reference_code: string | null;
	company_remark: number | null;
	main_field: string | null;
	principal: any;
	manufacturer: any;
	paymentmethods: number[];

	static mapFromViewModel(
		viewData: InventoryMasterSupplierVendorViewModel
	): InventoryMasterSupplierManagementVendorFormModel {
		const formData = new InventoryMasterSupplierManagementVendorFormModel();

		formData.id = viewData.id;
		formData.vendor_id = viewData.vendor_id;
		formData.vendor_name = viewData.vendor_name;
		formData.company_registration_number = viewData.company_registration_number;
		formData.business_category = viewData.business_category?.id;
		formData.email = viewData.email;
		formData.telephone_number = viewData.telephone_number;
		formData.fax_number = viewData.fax_number;
		formData.supplier_note = viewData.supplier_note;
		formData.vendor_name_local = viewData.vendor_name_local;
		formData.company_type = viewData.company_type?.id;
		formData.taxpayer_number = viewData.tax_payer_number;
		formData.website = viewData.website;
		formData.mobile_phone = viewData.mobile_phone;
		formData.location = viewData.location?.id;
		formData.bank_name = viewData.bank_name;
		formData.account_number = viewData.account_number;
		formData.vat_type = viewData.vat_type?.id;
		formData.term_of_payment = viewData.term_of_payment;
		formData.default_days = viewData.default_days;
		formData.minimum_amount = viewData.minimum_amount;
		formData.discount_rate_per_bill = viewData.discount_rate_per_bill;
		formData.minimum_amount_status = viewData.minimum_amount_status === 1 ? true : false;
		formData.discount_rate_per_bill_status = viewData.discount_rate_per_bill_status === 1 ? true : false;
		formData.create_date = parseDate(viewData.create_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.alert_setting = viewData.alert_setting === 1 ? true : false;
		formData.alert_message = viewData.alert_message;
		formData.company_status = viewData.company_status;
		formData.erp_supplier_code = viewData.erp_supplier_code;
		formData.customer_id = viewData.customer_id;
		formData.reference_code = viewData.reference_code;
		formData.company_remark = viewData.company_remark?.id;
		formData.main_field = viewData.main_field;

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

		formData.principal = viewData.vendor_principle;
		formData.manufacturer = viewData.vendor_manufacturer;
		formData.paymentmethods = viewData.payment_method.map((item: any) => item.id);

		return formData;
	}

	static mapAddressFromViewModel(viewData: InventoryMasterSupplierVendorViewModel): AddressV2FormModel {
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

export interface IPrincipalForm {
	id: FormControl<number | null>;
	principal_id: FormControl<number | null>;
	principal_name: FormControl<string | null>;
	principal_contact_person_id: FormControl<number | null>;
}

export class PrincipalForm implements IPrincipalForm {
	id = new FormControl<number | null>(null);
	principal_id = new FormControl<number | null>(null);
	principal_name = new FormControl<string | null>(null);
	principal_contact_person_id = new FormControl<number | null>(null);
}

export interface IManufacturerForm {
	id: FormControl<number | null>;
	manufacturer_id: FormControl<number | null>;
	manufacturer_name: FormControl<string | null>;
	manufacturer_contact_person_id: FormControl<number | null>;
}

export class ManufacturerForm implements IManufacturerForm {
	id = new FormControl<number | null>(null);
	manufacturer_id = new FormControl<number | null>(null);
	manufacturer_name = new FormControl<string | null>(null);
	manufacturer_contact_person_id = new FormControl<number | null>(null);
}
