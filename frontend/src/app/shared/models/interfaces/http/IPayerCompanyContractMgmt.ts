import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IEnumData } from "./IEnumData";
import { IIncomeType } from "./IIncomeType";

// infomation
export interface IPayerInfoCompanyDetails extends IConcurrencyRequestV2 {
	id: number;
	company_id: string;
	company_name: string;
	company_name_local: string;
	tax_id: number;
	payment_detail: string;
	credit_term: string;
	is_active: number;
	start_date: string;
	employee?: IPayerEmployee[];
	contact_details_list: IPayerInfoContactPerson[];
	head_quarters: IPayerInfoAddress;
	business_office: IPayerInfoAddress;
	invoice_address: IPayerInfoAddress;
	information_id: number;
}

export interface IPayerInfoContactPerson {
	contact_person: string;
	company_role: string;
	mobile_number: number;
	extension: string;
	email: string;
}

export interface IPayerInfoAddress {
	address_line_one: string;
	address_line_two?: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: number;
	postal_code_uuid: number;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;
}

// Employee list
export interface IPayerEmployee {
	employeeID: string;
	employeeName: string;
	sex: string;
	dateOfBirth: string;
	age: number;
	contactNumber: string;
	email: string;
	startDate: string;
	citizenID?: string;
	passportID?: string;
}

// Corporate Plan

//- basic info
export interface IPayerCorpBasicInfo {
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: number;
	reimbursement_model: number;
	price_parameter: number;
	note: string;
	is_active: number;
	is_expiry: string;
	start_date: string;
	end_date: string;
}

//- discount factor
export interface IPayerCorpDiscountFactor {
	discount_type: string;
}

export interface IPayerCorpDiscountDetail {
	income_type_id: IIncomeType;
	opd_discount: number;
	ipd_discount: number;
}

export interface IPayerCorpPlan extends IConcurrencyRequestV2 {
  company_id: string;
	plan_code: string;
	plan_name: string;
	plan_name_local: string;
	payment_by: IEnumData;
	reimbursement_model: IEnumData;
	price_parameter: IEnumData;
	note: string;
	is_expiry: string;
	start_date: string;
	end_date: string;
	discount_factor_type: boolean;
	income_type_details: IPayerCorpDiscountDetail[];
	information_id: number;
	information: IInformation;
  account_code: IEnumData
}
export interface IInformation {
	id: number;
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	is_active: boolean;
	start_date: string;
}
