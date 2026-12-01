import { AddressTypeEnum } from "@shared/enums/address-type.enum";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { AddressViewModel } from "../view/address.view";

export class AddressPayload extends ConcurrencyPayload {
	addressIdUlid: string | null;
	idUlid: string | null;
	line1: string;
	line2: string | null;
	line3: string | null;
	countryIdUlid: string | null;
	provinceIdUlid: string | null;
	districtIdUlid: string | null;
	subDistrictIdUlid: string | null;
	postalCode: string | null;
	isPrimaryAddress: boolean;
	type: number;
	otherLabel: string | null;

	static mapFromFormModel(formData: AddressFormModel): AddressPayload {
		const payload = new AddressPayload();
		payload.addressIdUlid = formData.id;
		payload.idUlid = formData.id;
		payload.line1 = formData.addressLine1;
		payload.line2 = formData.addressLine2;
		payload.line3 = formData.addressLine3;
		payload.subDistrictIdUlid = formData.subDistrictId;
		payload.districtIdUlid = formData.districtId;
		payload.provinceIdUlid = formData.provinceId;
		payload.countryIdUlid = formData.countryId;
		payload.postalCode = formData.postalCodeValue;
		payload.isPrimaryAddress = (formData.isPrimaryAddress as boolean) || false;
		payload.type = formData.addressType as number;
		payload.otherLabel = formData.addressTypeValue === AddressTypeEnum.OTHER ? formData.otherAddressType : null;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	static mapFromViewModel(viewData: AddressViewModel): AddressPayload {
		const payload = new AddressPayload();
		payload.addressIdUlid = viewData.id;
		payload.idUlid = viewData.id;
		payload.line1 = viewData.addressLine1;
		payload.line2 = viewData.addressLine2;
		payload.line3 = viewData.addressLine3;
		payload.subDistrictIdUlid = viewData.subDistrictId;
		payload.districtIdUlid = viewData.districtId;
		payload.provinceIdUlid = viewData.provinceId;
		payload.countryIdUlid = viewData.countryId;
		payload.postalCode = viewData.postalCodeValue;
		payload.isPrimaryAddress = (viewData.isPrimaryAddress as boolean) || false;
		payload.type = viewData.addressType as number;
		payload.otherLabel = viewData.addressTypeValue === AddressTypeEnum.OTHER ? viewData.otherAddressType : null;
		payload.recordVersion = viewData.recordVersion;
		return payload;
	}
}
