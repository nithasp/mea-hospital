export interface IContactDetailsList {
	contact_person: string;
	company_role: string;
	mobile_number: number;
	extension: string;
	email: string;
}

export interface IHeadQuarters {
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: number;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;
}

export interface IBusinessOffice {
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: number;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;
}

export interface IInvoiceAddress {
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: number;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;
}
