import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { getFullName, getName } from "@shared/functions/translation.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IContactPerson, IRelativeContactPerson } from "@shared/models/interfaces/http/IContactPerson";
import { IContactType } from "@shared/models/interfaces/http/IContactType";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ContactTypeViewModel } from "@shared/models/view/contact-type.view";

export class ContactPersonViewModel extends ConcurrencyRequest {
	personDetailIdUlid: string;
	id: string;
	initialId: number;
	initialValue: string;
	firstName: string;
	lastName: string;
	role: string;
	employeeId: string;
	email: string;
	mobileNumber: string;
	phoneNumber: string;
	mobileNumberCountryCode: string;
	phoneNumberCountryCode: string;
	socialMediaId: string;
	fax: string;

	get phoneNumberWithCountryCode(): string {
		return this.phoneNumber && this.phoneNumberCountryCode ? `${this.phoneNumberCountryCode} ${this.phoneNumber}` : "";
	}

	get mobileNumberWithCountryCode(): string {
		return this.mobileNumber && this.mobileNumberCountryCode
			? `${this.mobileNumberCountryCode} ${this.mobileNumber}`
			: "";
	}

	get contactPersonName(): string {
		return getName(this.initialValue || "", this.firstName, this.lastName);
	}

	static mapFromHttpModel(httpData: IContactPerson): ContactPersonViewModel {
		const viewData = new ContactPersonViewModel();
		viewData.personDetailIdUlid = httpData.personDetailIdUlid;
		viewData.id = httpData.idUlid;
		if (httpData.personTitle) {
			viewData.initialId = httpData.personTitle.idInt;
			viewData.initialValue = httpData.personTitle.label;
		}
		viewData.firstName = httpData.firstName;
		viewData.lastName = httpData.lastName;
		viewData.role = httpData.roleOrPosition;
		viewData.employeeId = httpData.employeeId;
		viewData.email = httpData.email;
		if (httpData.phoneNumber && httpData.phoneNumberCountryCode) {
			const mobileNumber = parsePhoneNumber(httpData.phoneNumber, {
				defaultCallingCode: httpData.phoneNumberCountryCode
			}) as PhoneNumber;
			viewData.phoneNumber = mobileNumber && mobileNumber.nationalNumber;
			viewData.phoneNumberCountryCode = httpData.phoneNumberCountryCode;
		}
		if (httpData.mobileNumber && httpData.mobileNumberCountryCode) {
			const mobileNumber = parsePhoneNumber(httpData.mobileNumber, {
				defaultCallingCode: httpData.mobileNumberCountryCode
			}) as PhoneNumber;
			viewData.mobileNumber = mobileNumber && mobileNumber.nationalNumber;
			viewData.mobileNumberCountryCode = httpData.mobileNumberCountryCode;
		}
		viewData.socialMediaId = httpData.socialMediaId;
		viewData.fax = httpData.fax;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class StaffContactPersonViewModel extends ConcurrencyRequest {
	id: string;
	email: string;
	phoneNumbers: ContactTypeViewModel[] = [];
	socialMediaDetails: ContactTypeViewModel[] = [];

	static mapFromHttpModel(httpData: IContactPerson): StaffContactPersonViewModel {
		const viewData = new StaffContactPersonViewModel();
		viewData.id = httpData.idUlid;
		viewData.email = httpData.email;
		viewData.phoneNumbers = Array.isArray(httpData.phoneNumbers)
			? httpData.phoneNumbers.map(phone => ContactTypeViewModel.mapFromHttpModel(phone))
			: [];
		viewData.socialMediaDetails = Array.isArray(httpData.socialMediaDetails)
			? httpData.socialMediaDetails.map(media => ContactTypeViewModel.mapFromHttpModel(media))
			: [];
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class RelativeContactPersonViewModel implements ConcurrencyRequest {
	idInt: number;
	idUlid: string;
	firstName: string;
	lastName: string;
	middleName: string;
	firstName_th: string;
	lastName_th: string;
	middleName_th: string;

	titleId: number;
	title: string;
	title_th: string;
	name: string;
	fullName: string;
	fullName_th: string;
	relationId: number;
	relationValue: string;
	mobileCountryCode: string;
	mobile: string;
	note: string;
	isPrimaryRelation: boolean;
	phoneNumbers: IContactType[];
	recordVersion: number | undefined;
	relatedPersonOtherLabel: string;
	relatedPersonIdUlid: string;
	updatedAt?: string;
	updatedBy?: IRecordedBy;
	phoneWithCountryCode: string;
	citizenId: string;
	address?: AddressViewModel;

	static mapFromHttpModel(httpData: IRelativeContactPerson): RelativeContactPersonViewModel {
		const viewData = new RelativeContactPersonViewModel();
		if (!httpData) {
			return viewData;
		}
		viewData.idInt = httpData.idInt;
		viewData.name = httpData.firstName;
		viewData.firstName = httpData?.firstName;
		viewData.lastName = httpData?.lastName;
		viewData.middleName = httpData?.middleName;
		viewData.firstName_th = httpData?.firstName_th;
		viewData.lastName_th = httpData?.lastName_th;
		viewData.middleName_th = httpData?.middleName_th;
		viewData.citizenId = httpData?.citizenId;
		viewData.title = httpData?.personTitle?.label;
		viewData.title_th = httpData?.personTitle?.thaiLabel;
		viewData.titleId = httpData?.personTitle?.idInt;
		viewData.fullName =
			httpData.firstName &&
			getFullName(
				httpData?.personTitle?.label as string,
				httpData?.firstName,
				httpData?.middleName,
				httpData?.lastName
			);
		viewData.fullName_th =
			httpData.firstName_th &&
			getFullName(
				httpData?.personTitle?.thaiLabel,
				httpData?.firstName_th,
				httpData?.middleName_th,
				httpData?.lastName_th
			);
		if (httpData.personRelation) {
			viewData.relationId = httpData.personRelation.idInt;
			viewData.relationValue = httpData.personRelation.label;
		}
		viewData.mobile = httpData.mobile;
		viewData.mobileCountryCode = httpData.mobileCountryCode;
		viewData.phoneNumbers = httpData.phoneNumbers || [];
		viewData.relatedPersonIdUlid = httpData.relatedPersonIdUlid;
		viewData.note = httpData?.note as string;
		viewData.isPrimaryRelation = httpData?.isPrimaryRelation as boolean;
		viewData.relatedPersonOtherLabel = httpData.otherRelationLabel;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		viewData.recordVersion = httpData.recordVersion;
		viewData.address = httpData.address && AddressViewModel.mapFromHttpModel(httpData.address);
		viewData.phoneWithCountryCode =
			viewData.mobile && viewData.mobileCountryCode ? `${viewData.mobileCountryCode} ${viewData.mobile}` : "";
		return viewData;
	}
}
