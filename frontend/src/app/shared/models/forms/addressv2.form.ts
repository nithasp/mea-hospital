import { FormControl, Validators } from "@angular/forms";
import { AddressV2ViewModal } from "../view/addressV2.view";
import { EMAIL_PATTERN, NUMBER_REGEXP } from "@shared/constants/regexp";

interface IAddressV2Form {
	address_line_one: FormControl<string | null> | string | null;
	address_line_two: FormControl<string | null> | string | null;
	country: FormControl<string | null> | string | null;
	country_uuid: FormControl<string | null> | string | null;
	district: FormControl<string | null> | string | null;
	district_uuid: FormControl<string | null> | string | null;
	sub_district: FormControl<string | null> | string | null;
	sub_district_uuid: FormControl<string | null> | string | null;
	postal_code: FormControl<string | null> | string | null;
	postal_code_uuid: FormControl<string | null> | string | null;
	province: FormControl<string | null> | string | null;
	province_uuid: FormControl<string | null> | string | null;
	contact: FormControl<number | null> | number | null;
	email: FormControl<string | null> | string | null;
}

export class AddressV2Form implements IAddressV2Form {
	address_line_one = new FormControl<string | null>(null);
	address_line_two = new FormControl<string | null>(null);
	country = new FormControl<string | null>(null);
	country_uuid = new FormControl<string | null>(null);
	district = new FormControl<string | null>(null);
	district_uuid = new FormControl<string | null>(null);
	sub_district = new FormControl<string | null>(null);
	sub_district_uuid = new FormControl<string | null>(null);
	postal_code = new FormControl<string | null>(null);
	postal_code_uuid = new FormControl<string | null>(null);
	province = new FormControl<string | null>(null);
	province_uuid = new FormControl<string | null>(null);
	contact = new FormControl<number | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	email = new FormControl<string | null>(null, { validators: [Validators.pattern(EMAIL_PATTERN)] });
}

export class AddressV2FormModel implements IAddressV2Form {
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: string;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;

	static mapFromViewModel(viewData: AddressV2ViewModal): AddressV2FormModel {
		const formData = new AddressV2FormModel();

		formData.address_line_one = viewData.address_line_one;
		formData.address_line_two = viewData.address_line_two;
		formData.country = viewData.country;
		formData.country_uuid = viewData.country_uuid;
		formData.district = viewData.district;
		formData.district_uuid = viewData.district_uuid;
		formData.sub_district = viewData.sub_district;
		formData.sub_district_uuid = viewData.sub_district_uuid;
		formData.postal_code = viewData.postal_code;
		formData.postal_code_uuid = viewData.postal_code_uuid;
		formData.province = viewData.province;
		formData.province_uuid = viewData.province_uuid;
		formData.contact = viewData.contact;
		formData.email = viewData.email;

		return formData;
	}
}
