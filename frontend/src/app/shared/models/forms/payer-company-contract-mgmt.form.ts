import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions/date.functions";

import { PayerCompanyContractMgtItemViewModel } from "../view/payer-company-contract-mgmt.view";

import { AddressV2FormModel, AddressV2Form } from "./addressv2.form";

interface IPayerCompanyContractMgtItemForm {
	id: FormControl<any | null> | any | null;
	company_id: FormControl<string | null> | string | null;
	company_name: FormControl<string | null> | string | null;
	company_name_local: FormControl<string | null> | string | null;
	tax_id: FormControl<number | null> | number | null;
	payment_detail: FormControl<string | null> | string | null;
	credit_term: FormControl<string | null> | string | null;
	is_active: FormControl<string | number | null> | string | number | null;
	start_date: FormControl<string | null> | string | null;
	contact_details_list: FormArray<FormGroup<PayerCorpContactPersonForm>> | PayerCorpContactPersonModel[] | null;
	head_quarters: FormGroup<AddressV2Form> | AddressV2FormModel | null;
	business_office: FormGroup<AddressV2Form> | AddressV2FormModel | null;
	invoice_address: FormGroup<AddressV2Form> | AddressV2FormModel | null;
}

export class PayerCompanyContractMgtItemForm implements IPayerCompanyContractMgtItemForm {
	id = new FormControl<any | null>(null);
	company_id = new FormControl<string | null>(null, Validators.required);
	company_name = new FormControl<string | null>(null, Validators.required);
	company_name_local = new FormControl<string | null>(null, Validators.required);
	tax_id = new FormControl<number | null>(null, [Validators.required, Validators.pattern(/^\d+$/)]);
	payment_detail = new FormControl<string | null>(null);
	credit_term = new FormControl<string | null>(null);
	is_active = new FormControl<string | number | null>(null);
	start_date = new FormControl<string | null>(null, Validators.required);
	contact_details_list = new FormArray<FormGroup<PayerCorpContactPersonForm>>([]);
	head_quarters = new FormGroup<AddressV2Form>(new AddressV2Form());
	business_office = new FormGroup<AddressV2Form>(new AddressV2Form());
	invoice_address = new FormGroup<AddressV2Form>(new AddressV2Form());
	extension: any;
}
export class PayerCompanyContractMgtFormModel implements IPayerCompanyContractMgtItemForm {
	id: any;
	company_id: string;
	company_name: string;
	company_name_local: string;
	tax_id: number;
	payment_detail: string;
	credit_term: string;
	is_active: number;
	start_date: string;

	contact_details_list: IPayerCorpContactPerson[];
	head_quarters: AddressV2FormModel;
	business_office: AddressV2FormModel;
	invoice_address: AddressV2FormModel;

	static mapFromViewModel(viewData: PayerCompanyContractMgtItemViewModel): PayerCompanyContractMgtFormModel {
		const formData = new PayerCompanyContractMgtFormModel();

		if (viewData) {
			formData.id = viewData.id;
			formData.company_id = viewData.companyID;
			formData.company_name = viewData.companyName;
			formData.company_name_local = viewData.companyNameTH;
			formData.tax_id = viewData.taxID;
			formData.payment_detail = viewData.paymentDetail;
			formData.credit_term = viewData.creditTerm;
			formData.is_active = viewData.is_active;
			formData.start_date = parseDate(viewData.startDate, "DD-MM-YYYY", "YYYY-MM-DD");
			formData.contact_details_list =
				viewData.contactPersons.map(person => ({
					contact_person: person.contact_person,
					company_role: person.company_role,
					mobile_number: person.mobile_number,
					extension: person.extension,
					email: person.email
				})) ?? [];
			formData.head_quarters = viewData.headQuartersAddress;
			formData.business_office = viewData.businessAddress;
			formData.invoice_address = viewData.invoiceAddress;
		}
		return formData;
	}
}
export interface IPayerCorpContactPerson {
	contact_person: string | null;
	company_role: string | null;
	mobile_number: number | null;
	extension: string | null;
	email: string | null;
}
interface IPayerCorpContactPersonForm {
	contact_person: FormControl<string | null> | string | null;
	company_role: FormControl<string | null> | string | null;
	mobile_number: FormControl<number | null> | number | null;
	extension: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
}
export class PayerCorpContactPersonForm implements IPayerCorpContactPersonForm {
	contact_person = new FormControl<string | null>(null);
	mobile_number = new FormControl<number | null>(null);
	company_role = new FormControl<string | null>(null);
	extension = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null);
}

export class PayerCorpContactPersonModel implements IPayerCorpContactPersonForm {
	contact_person: string | null;
	company_role: string | null;
	mobile_number: number | null;
	extension: string | null;
	email: string | null;

	static mapFromViewModel(viewData: IPayerCorpContactPerson): PayerCorpContactPersonModel {
		const formData = new PayerCorpContactPersonModel();
		formData.contact_person = viewData.contact_person;
		formData.company_role = viewData.company_role;
		formData.mobile_number = viewData.mobile_number;
		formData.extension = viewData.extension;
		formData.email = viewData.email;
		return formData;
	}
}
