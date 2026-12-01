import { FormControl } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { AddressViewModel } from "@shared/models/view/address.view";

interface IAddressForm {
	id: FormControl<string | null> | string | null;
	addressType: FormControl<number | null> | number | null;
	addressTypeValue: FormControl<string | null> | string | null;
	otherAddressType: FormControl<string | null> | string | null;
	addressLine1: FormControl<string> | string;
	addressLine2: FormControl<string | null> | string | null;
	addressLine3: FormControl<string | null> | string | null;
	addressLine4: FormControl<string | null> | string | null;
	subDistrictId: FormControl<string | null> | string | null;
	subDistrictValue: FormControl<string | null> | string | null;
	subDistrictThaiValue: FormControl<string | null> | string | null;
	districtId: FormControl<string | null> | string | null;
	districtValue: FormControl<string | null> | string | null;
	districtThaiValue: FormControl<string | null> | string | null;
	provinceId: FormControl<string | null> | string | null;
	provinceValue: FormControl<string | null> | string | null;
	provinceThaiValue: FormControl<string | null> | string | null;
	countryId: FormControl<string | null> | string | null;
	countryValue: FormControl<string | null> | string | null;
	countryThaiValue: FormControl<string | null> | string | null;
	postalCode: FormControl<string | null> | string | null;
	postalCodeValue: FormControl<string | null> | string | null;
	isPrimaryAddress: FormControl<boolean | null> | boolean | null;
	recordVersion?: FormControl<number | null> | number;
	isNew: FormControl<boolean | null> | boolean;
}

export class AddressForm implements IAddressForm {
	id = new FormControl<string | null>(null);
	addressType = new FormControl<number | null>(null);
	addressTypeValue = new FormControl<string | null>(null);
	otherAddressType = new FormControl<string | null>(null);
	addressLine1 = new FormControl<string>("", {
		nonNullable: true
	});
	addressLine2 = new FormControl<string | null>(null);
	addressLine3 = new FormControl<string | null>(null);
	addressLine4 = new FormControl<string | null>(null);
	subDistrictId = new FormControl<string | null>(null);
	subDistrictValue = new FormControl<string | null>(null);
	subDistrictThaiValue = new FormControl<string | null>(null);
	districtId = new FormControl<string | null>(null);
	districtValue = new FormControl<string | null>(null);
	districtThaiValue = new FormControl<string | null>(null);
	provinceId = new FormControl<string | null>(null);
	provinceValue = new FormControl<string | null>(null);
	provinceThaiValue = new FormControl<string | null>(null);
	countryId = new FormControl<string | null>(null);
	countryValue = new FormControl<string | null>(null);
	countryThaiValue = new FormControl<string | null>(null);
	postalCodeValue = new FormControl<string | null>(null);
	postalCode = new FormControl<string | null>(null);
	isPrimaryAddress = new FormControl<boolean | null>(false);
	recordVersion = new FormControl<number | null>(null);
	isNew = new FormControl<boolean | null>(false);
}

export class AddressFormModel extends ProgressStatus implements IAddressForm, IConcurrencyRequest {
	id: string | null;
	addressType: number | null;
	addressTypeValue: string | null;
	otherAddressType: string | null;
	addressLine1: string;
	addressLine2: string | null;
	addressLine3: string | null;
	addressLine4: string | null;
	subDistrictId: string | null;
	subDistrictValue: string | null;
	subDistrictThaiValue: string | null;
	districtId: string | null;
	districtValue: string | null;
	districtThaiValue: string | null;
	provinceId: string | null;
	provinceValue: string | null;
	provinceThaiValue: string | null;
	countryId: string | null;
	countryValue: string | null;
	countryThaiValue: string | null;
	postalCode: string | null;
	postalCodeValue: string | null;
	isPrimaryAddress: boolean | null;
	recordVersion: number | undefined;
	isNew: boolean = false;

	static mapFromViewModel(viewData: AddressViewModel): AddressFormModel {
		const formData = new AddressFormModel();
		formData.id = viewData.id;
		formData.addressType = viewData.addressTypeId;
		formData.addressTypeValue = viewData.addressTypeValue;
		formData.otherAddressType = viewData.otherAddressType;
		formData.addressLine1 = viewData.addressLine1;
		formData.addressLine2 = viewData.addressLine2;
		formData.addressLine3 = viewData.addressLine3;
		formData.subDistrictId = viewData.subDistrictId;
		formData.subDistrictValue = viewData.subDistrictValue;
		formData.subDistrictThaiValue = viewData.subDistrictThaiValue;
		formData.districtId = viewData.districtId;
		formData.districtValue = viewData.districtValue;
		formData.districtThaiValue = viewData.districtThaiValue;
		formData.provinceId = viewData.provinceId;
		formData.provinceValue = viewData.provinceValue;
		formData.provinceThaiValue = viewData.provinceThaiValue;
		formData.countryId = viewData.countryId;
		formData.countryValue = viewData.countryValue;
		formData.countryThaiValue = viewData.countryThaiValue;
		formData.postalCode = viewData.subDistrictId;
		formData.postalCodeValue = viewData.postalCodeValue;
		formData.isPrimaryAddress = viewData.isPrimaryAddress;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
