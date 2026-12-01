import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions/date.functions";

import { InsuranceManagementViewModel } from "../view/insurance-management.view";

import { AddressV2FormModel, AddressV2Form } from "./addressv2.form";
import { ContactDetailsForm, ContactDetailsFormModel } from "./contact-details.form";
import { NUMBER_REGEXP } from "@shared/constants/regexp";

interface IInsuranceManagementForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	company_id: FormControl<string | null> | string | null;
	tax_id: FormControl<number | null> | number | null;
	company_name: FormControl<string | null> | string | null;
	company_name_local: FormControl<string | null> | string | null;
	payment_detail: FormControl<string | null> | string | null;
	credit_term: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	contact_details_list: FormArray<FormGroup<ContactDetailsForm>> | ContactDetailsFormModel[] | null;
	head_quarters: FormGroup<AddressV2Form> | AddressV2FormModel;
	business_office: FormGroup<AddressV2Form> | AddressV2FormModel;
	invoice_address: FormGroup<AddressV2Form> | AddressV2FormModel;
}

export class InsuranceManagementForm implements IInsuranceManagementForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	company_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	tax_id = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	company_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	company_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	payment_detail = new FormControl<string | null>(null);
	credit_term = new FormControl<string | null>(null);
	start_date = new FormControl<string | null>(null);
	contact_details_list = new FormArray<FormGroup<ContactDetailsForm>>([]);
	head_quarters = new FormGroup<AddressV2Form>(new AddressV2Form());
	business_office = new FormGroup<AddressV2Form>(new AddressV2Form());
	invoice_address = new FormGroup<AddressV2Form>(new AddressV2Form());
}

export class InsuranceManagementFormModel {
	id: number;
	is_active: number;
	company_id: string;
	tax_id: number;
	company_name: string;
	company_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: ContactDetailsFormModel[];
	head_quarters: AddressV2FormModel;
	business_office: AddressV2FormModel;
	invoice_address: AddressV2FormModel;

	static mapFromViewModel(viewData: InsuranceManagementViewModel): InsuranceManagementFormModel {
		const formData = new InsuranceManagementFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.is_active = viewData.is_active;
		formData.company_id = viewData.company_id;
		formData.tax_id = viewData.tax_id;
		formData.company_name = viewData.company_name;
		formData.company_name_local = viewData.company_name_local;
		formData.payment_detail = viewData.payment_detail;
		formData.credit_term = viewData.credit_term;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.contact_details_list = viewData.contact_details_list.map(row =>
			ContactDetailsFormModel.mapFromViewModel(row)
		);
		formData.head_quarters = viewData.head_quarters;
		formData.business_office = viewData.business_office;
		formData.invoice_address = viewData.invoice_address;

		return formData;
	}
}
