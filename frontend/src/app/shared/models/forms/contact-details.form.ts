import { FormControl } from "@angular/forms";

import { IContactDetailsList } from "../interfaces/http/IPayerType";

interface IContactDetailsForm {
	contact_person: FormControl<string | null> | string | null;
	company_role: FormControl<string | null> | string | null;
	mobile_number: FormControl<number | null> | number | null;
	extension: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
}

export class ContactDetailsForm implements IContactDetailsForm {
	contact_person = new FormControl<string | null>(null);
	company_role = new FormControl<string | null>(null);
	mobile_number = new FormControl<number | null>(null);
	extension = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null);
}

export class ContactDetailsFormModel {
	contact_person: string;
	company_role: string;
	mobile_number: number;
	extension: string;
	email: string;

	static mapFromViewModel(viewData: IContactDetailsList): ContactDetailsFormModel {
		const formData = new ContactDetailsFormModel();

		formData.contact_person = viewData.contact_person;
		formData.company_role = viewData.company_role;
		formData.mobile_number = viewData.mobile_number;
		formData.extension = viewData.extension;
		formData.email = viewData.email;

		return formData;
	}
}
