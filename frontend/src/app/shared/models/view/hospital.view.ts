import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";

export class HospitalViewModel extends ConcurrencyRequest {
	idUlid: string;
	companyId: string;
	companyName: string;
	logoDocIdUlid: string;
	logoUrl: string;
	hospitalId: string;
	title: string;
	thaiTitle: string;
	regNo: string;
	typeId: number;
	typeValue: string;
	startDate?: string;
  endDate?: string;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	sizeId: number;
	sizeValue: string;
	bedCapacity: number;
	doctorLicenseHolderName: string;
	doctorLicenseHolderId: string;
	website: string;
	email: string;
	socialMediaId: string;
	note: string;
	contactPersons: Array<ContactPersonViewModel>;
	addresses: Array<AddressViewModel>;
	specialities: Array<SpecialityViewModel>;
  autoCharge: boolean;
  autoChargeType: string;
  autoChargeFee: string;
  isActive?: boolean;

	get phoneNumberWithCountryCode(): string {
		return this.phoneNumber && this.phoneNumberCountryCode ? `${this.phoneNumberCountryCode} ${this.phoneNumber}` : "";
	}

	static mapFromHttpModel(httpData: IHospital): HospitalViewModel {
		const viewData = new HospitalViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.companyId = httpData.organizationIdUlid;
		viewData.companyName = httpData.organization ? httpData.organization.title : "";
		viewData.logoDocIdUlid = httpData.logoDocIdUlid;
		viewData.logoUrl = httpData.logoPath;
		viewData.title = httpData.title;
		viewData.thaiTitle = httpData.title_th;
		viewData.regNo = httpData.regNo;
		viewData.hospitalId = httpData.id;
		if (httpData.msoCategory) {
			viewData.typeId = httpData.msoCategory.idInt;
			viewData.typeValue = httpData.msoCategory.label;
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
		if (httpData.msoSize) {
			viewData.sizeId = httpData.msoSize.idInt;
			viewData.sizeValue = httpData.msoSize.label;
		}
		viewData.bedCapacity = httpData.bedCapacity;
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
    viewData.autoCharge = !!httpData.autoCharge ;
    viewData.autoChargeType = httpData.autoChargeType;
    viewData.autoChargeFee = httpData.autoChargeFee;
    viewData.isActive = httpData.status;
		return viewData;
	}
}
