import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";

export class ClinicViewModel extends ConcurrencyRequest {
	idUlid: string;
	companyId: string;
	companyName: string;
	logoDocIdUlid: string;
	logoPath: string;
	title: string;
	thaiTitle: string;
	regNo: string;
	clinicId: string;
	clinicTypeId: number;
	clinicTypeValue: string;
	startDate?: string;
  endDate?: string;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	doctorLicenseHolderName: string;
	doctorLicenseHolderId: string;
	website: string;
	email: string;
	socialMediaId: string;
	note: string;
	cityStateName: string;
	contactPersons: Array<ContactPersonViewModel>;
	addresses: Array<AddressViewModel>;
	specialities: Array<SpecialityViewModel>;
  isActive?: boolean;

	get phoneNumberWithCountryCode(): string {
		return this.phoneNumber && this.phoneNumberCountryCode ? `${this.phoneNumberCountryCode} ${this.phoneNumber}` : "";
	}

	static mapFromHttpModel(httpData: IClinic): ClinicViewModel {
		const viewData = new ClinicViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.companyId = httpData.organizationIdUlid;
		viewData.companyName = "";
		viewData.logoDocIdUlid = httpData.logoDocIdUlid;
		viewData.logoPath = httpData.logoPath;
		viewData.title = httpData.title;
		viewData.thaiTitle = httpData.title_th;
		viewData.regNo = httpData.regNo;
		viewData.clinicId = httpData.id;
		if (httpData.msoCategory) {
			viewData.clinicTypeId = httpData.msoCategory.idInt;
			viewData.clinicTypeValue = httpData.msoCategory.label;
		}
		viewData.startDate = httpData?.activeStartDatetime;
    viewData.endDate = httpData?.activeEndDatetime;
		if (httpData.phoneNumber && httpData.phoneNumberCountryCode) {
			const phoneNumber = parsePhoneNumber(httpData.phoneNumber, {
				defaultCallingCode: httpData.phoneNumberCountryCode
			}) as PhoneNumber;
			viewData.phoneNumber = phoneNumber && phoneNumber.nationalNumber;
			viewData.phoneNumberCountryCode = httpData.phoneNumberCountryCode;
		}
		if (httpData.license) {
			viewData.doctorLicenseHolderName = httpData.license.licenseHolderName;
			viewData.doctorLicenseHolderId = httpData.license.licenseNo;
		}
		viewData.website = httpData.website;
		viewData.email = httpData.email;
		viewData.socialMediaId = httpData.socialMediaId;
		viewData.note = httpData.note;
		viewData.contactPersons = Array.isArray(httpData.contactPersons)
			? httpData.contactPersons.map(person => ContactPersonViewModel.mapFromHttpModel(person))
			: [];
		viewData.addresses = Array.isArray(httpData.addresses)
			? httpData.addresses.map(address => AddressViewModel.mapFromHttpModel(address))
			: [];
		viewData.specialities = Array.isArray(httpData.specialities)
			? httpData.specialities.map(speciality => SpecialityViewModel.mapFromHttpModel(speciality))
			: [];
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		viewData.recordVersion = httpData.recordVersion;
    viewData.isActive = httpData.status;
		return viewData;
	}
}
