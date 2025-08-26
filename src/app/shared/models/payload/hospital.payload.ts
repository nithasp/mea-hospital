import { parsePhoneNumber, PhoneNumber } from "libphonenumber-js";

import { formatDate, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { HospitalBasicDetailFormModel } from "@shared/models/forms/hospital.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { ContactPersonPayload } from "@shared/models/payload/contact-person.payload";
import { SpecialityPayload } from "@shared/models/payload/department.payload";
import { HospitalViewModel } from "@shared/models/view/hospital.view";

export class HospitalPayload extends ConcurrencyPayload {
	msoIdUlid: string | null;
	id: string;
	title: string;
	title_th: string;
	note: string | null;
	organizationIdUlid: string;
	logoDocIdUlid: string | null;
	category: number;
	size: number;
	regNo: string;
	activeStartDatetime: string | null;
  activeEndDatetime: string | null;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	licenseHolderName: string | null;
	licenseHolderNo: string | null;
	bedCapacity: number | null;
	website: string | null;
	email: string;
	socialMediaId: string | null;
	contactPersons: IDeletableEntity<ContactPersonPayload, string>;
	addresses: IDeletableEntity<AddressPayload, string>;
	specialities: IDeletableEntity<SpecialityPayload, string>;
  autoCharge: number;
  autoChargeType: string | null;
  autoChargeFee: string | null;
  isActive?: boolean;

	static mapFromFormModel(formData: HospitalBasicDetailFormModel): HospitalPayload {
		const payload = new HospitalPayload();
		payload.msoIdUlid = formData.msoIdUlid;
		payload.id = formData.hospitalId;
		payload.title = formData.englishName;
		payload.title_th = formData.thaiName;
		payload.category = formData.hospitalType as number;
		payload.size = formData.hospitalSize as number;
		payload.organizationIdUlid = formData.companyId;
		payload.regNo = formData.regNo;
		payload.logoDocIdUlid = formData.logoDocIdUlid;
		payload.activeStartDatetime = formData.startDate ? getUTCStartOfDay(formData.startDate) as string : null;
    payload.activeEndDatetime = formData.endDate ? getUTCEndOfDay(formData.endDate) as string : null;
		if (formData.phoneNumberWithCountryCode) {
			const phoneNumber = parsePhoneNumber(formData.phoneNumberWithCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.phoneNumber = phoneNumber.nationalNumber;
				payload.phoneNumberCountryCode = `+${phoneNumber.countryCallingCode}`;
			}
		}
		payload.bedCapacity = formData.bedCapacity;
		payload.licenseHolderName = formData.doctorLicenseHolderName;
		payload.licenseHolderNo = formData.doctorLicenseHolderId;
		payload.website = formData.website;
		payload.email = formData.email;
		payload.socialMediaId = formData.socialMediaId;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
    payload.autoCharge = Number(formData.autoCharge);
    payload.autoChargeType = formData.autoChargeType;
    payload.autoChargeFee = formData.autoChargeFee?.toString() ?? "";
    payload.isActive = formData.isActive;
		return payload;
	}

	static mapFromViewModel(viewData: HospitalViewModel): HospitalPayload {
		const payload = new HospitalPayload();
		payload.msoIdUlid = viewData.idUlid;
		payload.id = viewData.hospitalId;
		payload.title = viewData.title;
		payload.title_th = viewData.thaiTitle;
		payload.category = viewData.typeId;
		payload.size = viewData.sizeId;
		payload.organizationIdUlid = viewData.companyId;
		payload.regNo = viewData.regNo;
		payload.logoDocIdUlid = viewData.logoDocIdUlid;
		payload.activeStartDatetime = viewData.startDate ? getUTCStartOfDay(viewData.startDate) as string : null;
    payload.activeEndDatetime = viewData.endDate ? getUTCEndOfDay(viewData.endDate) as string : null;
		payload.phoneNumber = viewData.phoneNumber;
		payload.phoneNumberCountryCode = viewData.phoneNumberCountryCode;
		payload.bedCapacity = viewData.bedCapacity;
		payload.licenseHolderName = viewData.doctorLicenseHolderName;
		payload.licenseHolderNo = viewData.doctorLicenseHolderId;
		payload.website = viewData.website;
		payload.email = viewData.email;
		payload.socialMediaId = viewData.socialMediaId;
		payload.note = viewData.note;
		payload.recordVersion = viewData.recordVersion;
    payload.autoCharge = Number(viewData.autoCharge);
    payload.autoChargeType = viewData.autoChargeType;
    payload.isActive = viewData.isActive;
    payload.autoChargeFee = viewData.autoChargeFee?.toString() ?? "";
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

	deleteContactPerson(contactPersonId: string) {
		this.contactPersons = {
			items: [],
			deletedItems: [contactPersonId]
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
