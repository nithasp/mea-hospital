import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import {
	IPayerCorpDiscountDetail,
	IPayerCorpPlan,
	IPayerEmployee,
	IPayerInfoCompanyDetails,
	IPayerInfoContactPerson
} from "../interfaces/http/IPayerCompanyContractMgmt";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

// Basic Info
export class PayerCompanyContractMgtItemViewModel extends ConcurrencyRequestV2 {
	companyID: string;
	companyName: string;
	companyNameTH: string;
	taxID: number;
	paymentDetail: string;
	creditTerm: string;
	isactiveStatus: number;
	startDate: string;
	information_id: number;

	employee: IPayerEmployee[];
	contactPersons: IPayerInfoContactPerson[];

	headQuartersAddress: any;
	businessAddress: any;
	invoiceAddress: any;

	static mapFromHttpModel(httpData: IPayerInfoCompanyDetails): PayerCompanyContractMgtItemViewModel {
		let viewData = new PayerCompanyContractMgtItemViewModel();
		viewData.companyID = httpData.company_id;
		viewData.companyName = httpData.company_name;
		viewData.companyNameTH = httpData.company_name_local;
		viewData.information_id = httpData.information_id;
		viewData.taxID = httpData.tax_id;
		viewData.paymentDetail = httpData.payment_detail;
		viewData.creditTerm = httpData.credit_term;
		viewData.isactiveStatus = httpData.is_active;
		viewData.startDate = httpData.start_date;

		if (httpData.contact_details_list && Array.isArray(httpData.contact_details_list)) {
			viewData.contactPersons = httpData.contact_details_list.map(person => {
				return {
					contact_person: person.contact_person,
					company_role: person.company_role,
					mobile_number: person.mobile_number,
					extension: person.extension,
					email: person.email
				};
			});
		} else {
			viewData.contactPersons = [];
		}
		viewData.headQuartersAddress = httpData.head_quarters;
		viewData.businessAddress = httpData.business_office;
		viewData.invoiceAddress = httpData.invoice_address;
		if (httpData.employee) {
			viewData.employee = httpData.employee;
		}

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		return viewData;
	}

	static mapDetailFromHttpModel(httpData: any): IPayerInfoCompanyDetails {
		let viewData: any = {};
		viewData.companyID = httpData.company_id;
		viewData.companyName = httpData.company_name;
		viewData.companyNameTH = httpData.company_name_local;
		viewData.taxID = httpData.tax_id;
		viewData.paymentDetail = httpData.payment_detail;
		viewData.creditTerm = httpData.credit_term;
		viewData.isactiveStatus = httpData.is_active;
		viewData.startDate = httpData.start_date;

		if (httpData.contact_details_list && Array.isArray(httpData.contact_details_list)) {
			viewData.contactPersons = httpData.contact_details_list.map(
				(person: { contact_person: any; company_role: any; mobile_number: any; email: any }) => {
					return {
						contact_person: person.contact_person,
						company_role: person.company_role,
						mobile_number: person.mobile_number,
						email: person.email
					};
				}
			);
		} else {
			viewData.contactPersons = [];
		}
		viewData.headQuartersAddress = httpData.head_quarters;
		viewData.businessAddress = httpData.business_office;
		viewData.invoiceAddress = httpData.invoice_address;
		viewData.employee = httpData.employee;
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		return viewData;
	}
}

// Employee List
export class PayerEmployeeListItemViewModel extends ConcurrencyRequestV2 {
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

	static mapFromHttpModel(httpData: IPayerEmployee): PayerEmployeeListItemViewModel {
		let viewData = new PayerEmployeeListItemViewModel();
		viewData.employeeID = httpData.employeeID;
		viewData.employeeName = httpData.employeeName;
		viewData.sex = httpData.sex;
		viewData.dateOfBirth = httpData.dateOfBirth;
		viewData.age = httpData.age;
		viewData.contactNumber = httpData.contactNumber;
		viewData.email = httpData.email;
		viewData.startDate = httpData.startDate ? formatLocalDateTime(httpData?.startDate, "DD-MM-YYYY, hh:mm a") : "";
		viewData.citizenID = httpData.citizenID;
		viewData.passportID = httpData.passportID;
		return viewData;
	}
}

// Corporate Plan
export class PayerCorpPlanItemViewModel extends ConcurrencyRequestV2 {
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
	company_name: string;
  account_code: IEnumData;
	static mapFromHttpModel(httpData: IPayerCorpPlan): PayerCorpPlanItemViewModel {
		let viewData = new PayerCorpPlanItemViewModel();

		viewData.id = httpData.id;
    viewData.company_id = httpData.company_id;
		viewData.is_active = httpData.is_active;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.plan_code = httpData.plan_code;
		viewData.plan_name = httpData.plan_name;
		viewData.plan_name_local = httpData.plan_name_local;
		viewData.information_id = httpData.information_id;
		viewData.payment_by = httpData.payment_by;
		viewData.reimbursement_model = httpData.reimbursement_model;
		viewData.price_parameter = httpData.price_parameter;
		viewData.note = httpData.note;
		viewData.is_expiry = httpData.is_expiry;
		viewData.start_date = httpData.start_date;
		viewData.end_date = httpData.end_date;
		viewData.discount_factor_type = httpData.discount_factor_type;
		viewData.income_type_details = httpData.income_type_details;
		viewData.company_name = httpData.information?.company_name;
    viewData.account_code = httpData.account_code

		return viewData;
	}
}
