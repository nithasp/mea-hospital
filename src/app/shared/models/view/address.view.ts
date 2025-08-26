import { AddressTypeEnum } from "@shared/enums/address-type.enum";
import { concatString } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { IChipSet } from "@ui/chips/chips.interfaces";

import { IDecodedAddressInfo } from "../interfaces/base/ICardReader";

export class AddressViewModel extends ConcurrencyRequest {
	id: string;
	addressType: number | null;
	addressTypeId: number;
	addressTypeValue: string;
	otherAddressType: string;
	isOtherAddressType: boolean;
	addressTypeChip: IChipSet[];
	addressLine1: string;
	addressLine2: string;
	addressLine3: string;
	subDistrictId: string;
	subDistrictValue: string;
	subDistrictThaiValue: string;
	districtId: string;
	districtValue: string;
	districtThaiValue: string;
	provinceId: string;
	provinceValue: string;
	provinceThaiValue: string;
	countryId: string;
	countryValue: string;
	countryThaiValue: string;
	postalCode: string;
	postalCodeValue: string;
	isPrimaryAddress: boolean;

	static mapFromHttpModel(httpData: IAddress): AddressViewModel {
		const viewData = new AddressViewModel();
		viewData.id = httpData.idUlid;
		if (httpData.addressType) {
			viewData.addressTypeId = httpData.addressType.idInt;
			viewData.addressType = httpData.addressType.idInt;
			viewData.addressTypeValue = httpData.addressType.label;
		}
		viewData.otherAddressType = httpData.otherLabel;
		viewData.isOtherAddressType = viewData.addressTypeValue === AddressTypeEnum.OTHER;
		viewData.addressTypeChip = httpData.addressType
			? [
					{
						id: viewData.addressTypeId,
						value: viewData.isOtherAddressType ? viewData.otherAddressType : viewData.addressTypeValue + " " + "Address"
					}
			  ]
			: [];
		viewData.addressLine1 = httpData.line1;
		viewData.addressLine2 = httpData.line2;
		viewData.addressLine3 = httpData.line3;
		viewData.subDistrictId = httpData.subDistrictIdUlid;
		viewData.subDistrictValue = httpData.subDistrictTitle;
		viewData.subDistrictThaiValue = httpData.subDistrictThaiTitle;
		viewData.districtId = httpData.districtIdUlid;
		viewData.districtValue = httpData.districtTitle;
		viewData.districtThaiValue = httpData.districtThaiTitle;
		viewData.provinceId = httpData.provinceIdUlid;
		viewData.provinceValue = httpData.provinceTitle;
		viewData.provinceThaiValue = httpData.provinceThaiTitle;
		viewData.countryId = httpData.countryIdUlid;
		viewData.countryValue = httpData.countryTitle;
		viewData.countryThaiValue = httpData.countryThaiTitle;
		viewData.postalCode = httpData.postalCode;
		viewData.postalCodeValue = httpData.postalCode;
		viewData.isPrimaryAddress = httpData.isPrimaryAddress;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}

	static convertToViewModel(formData: AddressFormModel): AddressViewModel {
		const viewData = new AddressViewModel();
		viewData.id = formData.id as string;
		if (formData.addressType) {
			viewData.addressTypeId = formData.addressType;
			viewData.addressType = formData.addressType;
			viewData.addressTypeValue = formData.addressTypeValue as string;
		}
		viewData.otherAddressType = formData.otherAddressType as string;
		viewData.isOtherAddressType = viewData.addressTypeValue === AddressTypeEnum.OTHER;
		viewData.addressTypeChip = formData.addressType
			? [
					{
						id: viewData.addressTypeId,
						value: viewData.isOtherAddressType ? viewData.otherAddressType : viewData.addressTypeValue + " " + "Address"
					}
			  ]
			: [];
		viewData.addressLine1 = formData.addressLine1;
		viewData.addressLine2 = formData.addressLine2 as string;
		viewData.addressLine3 = formData.addressLine3 as string;
		viewData.subDistrictId = formData.subDistrictId as string;
		viewData.subDistrictValue = formData.subDistrictValue as string;
		viewData.subDistrictThaiValue = formData.subDistrictThaiValue as string;
		viewData.districtId = formData.districtId as string;
		viewData.districtValue = formData.districtValue as string;
		viewData.districtThaiValue = formData.districtThaiValue as string;
		viewData.provinceId = formData.provinceId as string;
		viewData.provinceValue = formData.provinceValue as string;
		viewData.provinceThaiValue = formData.provinceThaiValue as string;
		viewData.countryId = formData.countryId as string;
		viewData.countryValue = formData.countryValue as string;
		viewData.countryThaiValue = formData.countryThaiValue as string;
		viewData.postalCode = formData.postalCode as string;
		viewData.postalCodeValue = formData.postalCodeValue as string;
		viewData.isPrimaryAddress = formData.isPrimaryAddress as boolean;
		return viewData;
	}

	static convertCardReaderAddressToView(decodedAddress: IDecodedAddressInfo): AddressViewModel {
		const viewData = new AddressViewModel();
		viewData.addressLine1 = concatString(" ", decodedAddress.Number, decodedAddress.Moo, decodedAddress.Trok);
		viewData.addressLine2 = concatString(" ", decodedAddress.Soi, decodedAddress.Thanon);
		viewData.subDistrictValue = decodedAddress.Tambon_Khwaeng;
		viewData.subDistrictThaiValue = decodedAddress.Tambon_Khwaeng;
		viewData.districtValue = decodedAddress.Amphoe_Khet;
		viewData.districtThaiValue = decodedAddress.Amphoe_Khet;
		viewData.provinceThaiValue = decodedAddress.Changwat;
		viewData.provinceValue = decodedAddress.Changwat;
		return viewData;
	}
}
