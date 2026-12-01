import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IContactType } from "@shared/models/interfaces/http/IContactType";

export class ContactTypeViewModel extends ConcurrencyRequest {
	idInt: number;
	email: string;
	phoneExtension: string;
	countryCode: string;
	phoneNumber: string;
	phoneTypeId: number;
	phoneTypeValue: string;
	fax: string;
	id: string;
	socialMediaTypeId: number;
	socialMediaTypeValue: string;
	contactTypeId: number;
	contactTypeValue: string;

	get phoneNumberWithCountryCode(): string {
		return this.phoneNumber && this.countryCode ? `${this.countryCode} ${this.phoneNumber}` : "";
	}

	static mapFromHttpModel(httpData: IContactType): ContactTypeViewModel {
		const viewData = new ContactTypeViewModel();
		viewData.idInt = httpData.idInt;
		viewData.email = httpData.email;
		viewData.phoneExtension = httpData.phoneExtension;
		if (httpData.phoneNumber && httpData.countryCode) {
			const mobileNumber = parsePhoneNumber(httpData.phoneNumber, {
				defaultCallingCode: httpData.countryCode
			}) as PhoneNumber;
			viewData.phoneNumber = mobileNumber && mobileNumber.nationalNumber;
			viewData.countryCode = httpData.countryCode;
		}
		if (httpData.phoneType) {
			viewData.phoneTypeId = httpData.phoneType.idInt;
			viewData.phoneTypeValue = httpData.phoneType.label;
		}
		viewData.id = httpData.id;
		viewData.fax = httpData.fax;
		if (httpData.socialMediaType) {
			viewData.socialMediaTypeId = httpData.socialMediaType.idInt;
			viewData.socialMediaTypeValue = httpData.socialMediaType.label;
		}
		if (httpData.contactType) {
			viewData.contactTypeId = httpData.contactType.idInt;
			viewData.contactTypeValue = httpData.contactType.label;
		}
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
