import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import {
	ContactPersonFormModel,
	RelativeContactPersonFormModel,
	StaffContactPersonFormModel
} from "@shared/models/forms/contact-person.form";
import { ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { RelativeContactPersonViewModel } from "../view/contact-person.view";

export class PhoneNumberPayload extends ConcurrencyPayload {
	idInt: number | null;
	countryCode: string | null;
	phoneNumber: string | null;
	phoneExtension?: string | null;
	phoneType: number | null;
	contactType: number | null;
	isActive: boolean;
	isPriorityContact: boolean;

	static mapFromFormModel(formData: ContactTypeFormModel): PhoneNumberPayload {
		const payload = new PhoneNumberPayload();
		payload.idInt = formData.idInt;
		const number = parsePhoneNumber(formData.phoneNumberWithCountryCode || ("" as string)) as PhoneNumber;
		if (number) {
			payload.phoneNumber = number.nationalNumber;
			payload.countryCode = `+${number.countryCallingCode}`;
		}
		payload.phoneExtension = formData.phoneNumberExtension;
		payload.phoneType = formData.phoneTypeId;
		payload.contactType = formData.contactTypeId;
		payload.isActive = true;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class EmailPayload extends ConcurrencyPayload {
	idInt: number | null;
	email: string | null;
	contactType: number | null;

	static mapFromFormModel(formData: ContactTypeFormModel): EmailPayload {
		const payload = new EmailPayload();
		payload.idInt = formData.idInt;
		payload.email = formData.email;
		payload.contactType = formData.contactTypeId;
		return payload;
	}
}

export class SocialMediaPayload extends ConcurrencyPayload {
	idInt: number | null;
	id: string | null;
	contactType: number | null;
	socialMediaType: number | null;
	isActive: boolean;

	static mapFromFormModel(formData: ContactTypeFormModel): SocialMediaPayload {
		const payload = new SocialMediaPayload();
		payload.idInt = formData.idInt;
		payload.id = formData.id;
		payload.contactType = formData.contactTypeId;
		payload.socialMediaType = formData.socialMediaTypeId;
		payload.isActive = true;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class FaxPayload extends ConcurrencyPayload {
	idInt: number | null;
	fax: string | null;
	contactType: number | null;

	static mapFromFormModel(formData: ContactTypeFormModel): FaxPayload {
		const payload = new FaxPayload();
		payload.idInt = formData.idInt;
		payload.fax = formData.fax;
		payload.contactType = formData.contactTypeId;
		return payload;
	}
}

export class ContactPersonPayload extends ConcurrencyPayload {
	personDetailIdUlid: string | null;
	initial: number;
	firstName: string;
	lastName: string;
	roleOrPosition: string | null;
	employeeId: string | null;
	mobileNumber: string | null;
	phoneNumber: string | null;
	mobileNumberCountryCode: string | null;
	phoneNumberCountryCode: string | null;
	email: string | null;
	socialMediaId: string | null;
	fax: string | null;

	static mapFromFormModel(formData: ContactPersonFormModel): ContactPersonPayload {
		const payload = new ContactPersonPayload();
		payload.personDetailIdUlid = formData.personDetailIdUlid;
		payload.initial = formData.initial as number;
		payload.firstName = formData.firstName;
		payload.lastName = formData.lastName;
		payload.roleOrPosition = formData.role;
		payload.employeeId = formData.employeeId;
		payload.email = formData.email;
		payload.socialMediaId = formData.socialMediaId;
		payload.fax = formData.fax;
		if (formData.mobileNumberWithCountryCode) {
			const mobileNumber = parsePhoneNumber(formData.mobileNumberWithCountryCode as string) as PhoneNumber;
			if (mobileNumber) {
				payload.mobileNumber = mobileNumber.nationalNumber;
				payload.mobileNumberCountryCode = `+${mobileNumber.countryCallingCode}`;
			}
		}
		if (formData.phoneNumberWithCountryCode) {
			const phoneNumber = parsePhoneNumber(formData.phoneNumberWithCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.phoneNumber = phoneNumber.nationalNumber;
				payload.phoneNumberCountryCode = `+${phoneNumber.countryCallingCode}`;
			}
		}
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class StaffContactPersonPayload extends ConcurrencyPayload {
	email: string | null;
	phoneNumbers: IDeletableEntity<PhoneNumberPayload, number>;
	socialMediaDetails: IDeletableEntity<SocialMediaPayload, number>;

	static mapFromFormModel(
		formData: StaffContactPersonFormModel,
		addedPhoneNumbers: ContactTypeFormModel[],
		addedSocialMedia: ContactTypeFormModel[]
	): StaffContactPersonPayload {
		const payload = new StaffContactPersonPayload();
		payload.email = formData.email;
		payload.phoneNumbers = {
			items: addedPhoneNumbers?.length ? addedPhoneNumbers.map(item => PhoneNumberPayload.mapFromFormModel(item)) : [],
			deletedItems: formData.deletedPhoneNumbers || []
		};
		payload.socialMediaDetails = {
			items: addedSocialMedia?.length ? addedSocialMedia.map(item => SocialMediaPayload.mapFromFormModel(item)) : [],
			deletedItems: formData.deletedSocialMedia || []
		};
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class RelativeContactPersonPayload extends ConcurrencyPayload {
	idUlid: string | null;
	personDetailIdUlid: string | null;
	relatedPersonIdUlid: string | null;
	name: string;
	relatedPersonType: number;
	otherLabel: string;
	mobileCountryCode: string;
	mobile: string;
	firstName?: string;
	lastName?: string;
	middleName?: string;
	title?: number;
	otherRelationLabel?: string;
	relatedPersonOtherLabel?: string;
	personRelation?: number;
	note?: string;
	firstName_th: string;
	lastName_th: string;
	middleName_th: string;
	citizenId: string;
	isPrimaryRelation?: boolean;
	address?: AddressPayload;

	static mapFromFormModel(formData: RelativeContactPersonFormModel): RelativeContactPersonPayload {
		const payload = new RelativeContactPersonPayload();
		const phoneNumber = parsePhoneNumber(formData.phoneNumberWithCountryCode || ("" as string)) as PhoneNumber;
		payload.idUlid = formData.relatedPersonIdUlid;
		payload.relatedPersonIdUlid = formData.relationUlid || formData.relatedPersonIdUlid || null;
		payload.firstName = formData?.firstName as string;
		payload.lastName = formData?.lastName as string;
		payload.citizenId = formData.citizenCardNo as string;
		payload.middleName = formData?.middleName as string;
		payload.firstName_th = formData?.firstName_th as string;
		payload.lastName_th = formData?.lastName_th as string;
		payload.middleName_th = formData?.middleName_th as string;
		payload.isPrimaryRelation = (formData.isPrimaryRelation as boolean) || false;
		payload.title = formData?.initialsId as number;
		payload.mobile = phoneNumber?.number;
		payload.mobileCountryCode = phoneNumber?.countryCallingCode;
		payload.otherRelationLabel = formData?.relation as string;
		payload.personRelation = formData?.relationId as number;
		payload.note = formData?.note as string;
		payload.otherLabel = formData.relation as string;
		payload.name = formData.name;
		if (phoneNumber) {
			payload.mobileCountryCode = `+${phoneNumber.countryCallingCode}`;
			payload.mobile = phoneNumber.nationalNumber;
		}
		payload.recordVersion = formData.recordVersion;
		payload.address = formData?.address && AddressPayload.mapFromFormModel(formData.address);
		return payload;
	}

	static mapFromViewModel(viewData: RelativeContactPersonViewModel): RelativeContactPersonPayload {
		const payload = new RelativeContactPersonPayload();
		// payload.idUlid = viewData.relationId+"";
		payload.relatedPersonIdUlid = viewData.relatedPersonIdUlid || null;
		payload.firstName = viewData?.firstName as string;
		payload.lastName = viewData?.lastName as string;
		payload.citizenId = viewData.citizenId as string;
		payload.middleName = viewData?.middleName as string;
		payload.firstName_th = viewData?.firstName_th as string;
		payload.lastName_th = viewData?.lastName_th as string;
		payload.middleName_th = viewData?.middleName_th as string;
		payload.isPrimaryRelation = (viewData.isPrimaryRelation as boolean) || false;
		payload.title = viewData?.titleId as number;
		payload.mobile = viewData?.mobile;
		payload.mobileCountryCode = viewData?.mobileCountryCode;
		payload.otherRelationLabel = viewData?.relatedPersonOtherLabel as string;
		payload.personRelation = viewData?.relationId as number;
		payload.note = viewData?.note as string;
		payload.otherLabel = viewData.relatedPersonOtherLabel as string;
		payload.name = viewData.name;

		payload.recordVersion = viewData.recordVersion;
		payload.address = viewData?.address && AddressPayload.mapFromViewModel(viewData.address);
		return payload;
	}
}
