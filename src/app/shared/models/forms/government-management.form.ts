import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { GovernmentManagementViewModel } from "../view/government-management.view";
import { ContactDetailsForm, ContactDetailsFormModel } from "./contact-details.form";
import { AddressV2FormModel, AddressV2Form } from "./addressv2.form";
import { parseDate } from "@shared/functions/date.functions";
import { URL_PATTERN } from "@shared/constants/regexp";

interface IGovernmentManagementForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	government_id: FormControl<string | null> | string | null;
	tax_id: FormControl<number | null> | number | null;
	government_name: FormControl<string | null> | string | null;
	government_name_local: FormControl<string | null> | string | null;
	payment_detail: FormControl<string | null> | string | null;
	credit_term: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	contact_details_list: FormArray<FormGroup<ContactDetailsForm>> | ContactDetailsFormModel[] | null;
	head_quarters: FormGroup<AddressV2Form> | AddressV2FormModel;
	business_office: FormGroup<AddressV2Form> | AddressV2FormModel;
	invoice_address: FormGroup<AddressV2Form> | AddressV2FormModel;
  payer_type_link: FormControl<string | null> | string | null;
}

export class GovernmentManagementForm implements IGovernmentManagementForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	government_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	tax_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	government_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	government_name_local = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	payment_detail = new FormControl<string | null>(null);
	credit_term = new FormControl<string | null>(null);
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	contact_details_list = new FormArray<FormGroup<ContactDetailsForm>>([]);
	head_quarters = new FormGroup<AddressV2Form>(new AddressV2Form());
	business_office = new FormGroup<AddressV2Form>(new AddressV2Form());
	invoice_address = new FormGroup<AddressV2Form>(new AddressV2Form());
  payer_type_link = new FormControl<string | null>(null ,{
		validators: [Validators.pattern(URL_PATTERN)],
		nonNullable: true
	});
}

export class GovernmentManagementFormModel {
	id: number;
	is_active: number;
	government_id: string;
	tax_id: number;
	government_name: string;
	government_name_local: string;
	payment_detail: string;
	credit_term: string;
	start_date: string;
	contact_details_list: ContactDetailsFormModel[];
	head_quarters: AddressV2FormModel;
	business_office: AddressV2FormModel;
	invoice_address: AddressV2FormModel;
  payer_type_link: string;

	static mapFromViewModel(viewData: GovernmentManagementViewModel): GovernmentManagementFormModel {
		const formData = new GovernmentManagementFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.is_active = viewData.is_active;
		formData.government_id = viewData.goverment_id;
		formData.tax_id = viewData.tax_id;
		formData.government_name = viewData.goverment_name;
		formData.government_name_local = viewData.goverment_name_local;
		formData.payment_detail = viewData.payment_detail;
		formData.credit_term = viewData.credit_term;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.contact_details_list = viewData.contact_details_list.map(row =>
			ContactDetailsFormModel.mapFromViewModel(row)
		);
		formData.head_quarters = viewData.head_quarters;
		formData.business_office = viewData.business_office;
		formData.invoice_address = viewData.invoice_address;
		formData.payer_type_link = viewData.payer_type_link;

		return formData;
	}
}
