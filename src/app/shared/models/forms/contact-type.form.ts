import { FormControl, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { ContactTypeViewModel } from "@shared/models/view/contact-type.view";

interface IContactTypeForm {
	phoneTypeLabel: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	phoneNumberExtension: FormControl<string | null> | string | null;
	socialMediaTypeLabel: FormControl<string | null> | string | null;
	socialMediaLabel: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
	idInt: FormControl<number | null> | number | null;
	email: FormControl<string | null> | string | null;
	countryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	phoneNumberWithCountryCode: FormControl<string | null> | string | null;
	phoneTypeId: FormControl<number | null> | number | null;
	fax: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	socialMediaTypeId: FormControl<number | null> | number | null;
	contactTypeId: FormControl<number | null> | number | null;
}

export class ContactTypeForm implements IContactTypeForm {
	phoneTypeLabel = new FormControl<string | null>(null);
	phoneNumberCountryCode = new FormControl<string | null>(null);
	phoneNumberExtension = new FormControl<string | null>(null, [Validators.pattern("^[0-9*#]*$")]);
	socialMediaTypeLabel = new FormControl<string | null>(null);
	socialMediaLabel = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
	idInt = new FormControl<number | null>(null);
	email = new FormControl<string | null>(null, {
		validators: [Validators.pattern(EMAIL_PATTERN)]
	});
	countryCode = new FormControl<string | null>(null);
	phoneNumber = new FormControl<string | null>(null);
	phoneNumberWithCountryCode = new FormControl<string | null>(null);
	phoneTypeId = new FormControl<number | null>(null);
	fax = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	socialMediaTypeId = new FormControl<number | null>(null);
	contactTypeId = new FormControl<number | null>(null);
}

export class ContactTypeFormModel extends ProgressStatus implements IContactTypeForm {
	phoneTypeLabel: string;
	phoneNumberCountryCode: string | null;
	phoneNumberExtension: string;
	socialMediaTypeLabel: string | null;
	socialMediaLabel: string | null;
	recordVersion?: number | undefined;
	idInt: number | null;
	email: string | null;
	countryCode: string | null;
	phoneNumber: string | null;
	phoneNumberWithCountryCode: string | null;
	phoneTypeId: number | null;
	fax: string | null;
	id: string | null;
	socialMediaTypeId: number | null;
	contactTypeId: number | null;

	static mapFromViewModel(viewData: ContactTypeViewModel | undefined): ContactTypeFormModel {
		const formData = new ContactTypeFormModel();
		if (viewData) {
			formData.phoneNumberExtension = viewData.phoneExtension;
			formData.phoneNumberCountryCode = viewData.countryCode;
			formData.phoneTypeLabel = viewData.phoneTypeValue;
			formData.socialMediaTypeLabel = viewData.socialMediaTypeValue;
			formData.socialMediaLabel = viewData.id;
			formData.idInt = viewData.idInt;
			formData.email = viewData.email;
			formData.countryCode = viewData.countryCode;
			formData.phoneNumber = viewData.phoneNumber;
			formData.phoneNumberWithCountryCode = viewData.phoneNumberWithCountryCode;
			formData.phoneTypeId = viewData.phoneTypeId;
			formData.fax = viewData.fax;
			formData.id = viewData.id;
			formData.socialMediaTypeId = viewData.socialMediaTypeId;
			formData.contactTypeId = viewData.contactTypeId;
		}
		return formData;
	}
}
