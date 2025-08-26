import { PhoneNumber } from "libphonenumber-js";

import { formatDate, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { parsePhoneNumber } from "@shared/functions/form.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { ClinicBasicDetailFormModel } from "@shared/models/forms/clinic.form";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { ContactPersonPayload } from "@shared/models/payload/contact-person.payload";
import { SpecialityPayload } from "@shared/models/payload/department.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";

export class ClinicPayload extends ConcurrencyPayload {
	msoIdUlid: string | null;
	organizationIdUlid: string;
	logoDocIdUlid: string | null;
	title: string;
	title_th: string;
	category: number;
	id: string;
	regNo: string;
	activeStartDatetime: string | null;
  activeEndDatetime: string | null;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	email: string;
	website: string | null;
	licenseHolderName: string | null;
	licenseHolderNo: string | null;
	note: string | null;
	socialMediaId: string | null;
	contactPersons: IDeletableEntity<ContactPersonPayload, string>;
	addresses: IDeletableEntity<AddressPayload, string>;
	specialities: IDeletableEntity<SpecialityPayload, string>;
  isActive?: boolean;

	static mapFromFormModel(formData: ClinicBasicDetailFormModel): ClinicPayload {
		const payload = new ClinicPayload();
		payload.msoIdUlid = formData.msoIdUlid;
		payload.organizationIdUlid = formData.companyId;
		payload.logoDocIdUlid = formData.logoDocIdUlid;
		payload.title = formData.englishName;
		payload.title_th = formData.thaiName;
		payload.id = formData.clinicId;
		payload.regNo = formData.regNo;
		payload.category = formData.clinicType as number;
		payload.activeStartDatetime = formData.startDate ? getUTCStartOfDay(formData.startDate) as string : null;
    payload.activeEndDatetime = formData.endDate ? getUTCEndOfDay(formData.endDate) as string : null;
		if (formData.phoneNumberWithCountryCode) {
			const phoneNumber = parsePhoneNumber(formData.phoneNumberWithCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.phoneNumber = phoneNumber.nationalNumber;
				payload.phoneNumberCountryCode = `+${phoneNumber.countryCallingCode}`;
			}
		}
		payload.licenseHolderName = formData.doctorLicenseHolderName;
		payload.licenseHolderNo = formData.doctorLicenseHolderId;
		payload.website = formData.website;
		payload.email = formData.email;
		payload.socialMediaId = formData.socialMediaId;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
    payload.isActive = formData.isActive;
		return payload;
	}

	static mapFromViewModel(viewData: ClinicViewModel): ClinicPayload {
		const payload = new ClinicPayload();
		payload.msoIdUlid = viewData.idUlid;
		payload.organizationIdUlid = viewData.companyId;
		payload.logoDocIdUlid = viewData.logoDocIdUlid;
		payload.title = viewData.title;
		payload.title_th = viewData.thaiTitle;
		payload.id = viewData.clinicId;
		payload.regNo = viewData.regNo;
		payload.category = viewData.clinicTypeId;
		payload.activeStartDatetime = viewData.startDate ? getUTCStartOfDay(viewData.startDate) as string : null;
    payload.activeEndDatetime = viewData.endDate ? getUTCEndOfDay(viewData.endDate) as string : null;
		payload.phoneNumber = viewData.phoneNumber;
		payload.phoneNumberCountryCode = viewData.phoneNumberCountryCode;
		payload.licenseHolderName = viewData.doctorLicenseHolderName;
		payload.licenseHolderNo = viewData.doctorLicenseHolderId;
		payload.website = viewData.website;
		payload.email = viewData.email;
		payload.socialMediaId = viewData.socialMediaId;
		payload.note = viewData.note;
		payload.recordVersion = viewData.recordVersion;
    payload.isActive = viewData?.isActive;
		return payload;
	}

	mapAddresses(addresses: AddressFormModel[]) {
		this.addresses = { items: addresses.map(address => AddressPayload.mapFromFormModel(address)), deletedItems: [] };
	}

	deleteAddress(addressId: string) {
		this.addresses = {
			items: [],
			deletedItems: [addressId]
		};
	}

	mapContactPersons(contactPersons: ContactPersonFormModel[]) {
		this.contactPersons = {
			items: contactPersons.map(person => ContactPersonPayload.mapFromFormModel(person)),
			deletedItems: []
		};
	}

	deleteContactPerson(contactPerson: string) {
		this.contactPersons = {
			items: [],
			deletedItems: [contactPerson]
		};
	}

	mapSpecialities(specialities: SpecialityFormModel[]) {
		this.specialities = {
			items: specialities.map(speciality => SpecialityPayload.mapFromFormModel(speciality)),
			deletedItems: []
		};
	}

	deleteSpeciality(specialityId: string) {
		this.specialities = {
			items: [],
			deletedItems: [specialityId]
		};
	}
}
