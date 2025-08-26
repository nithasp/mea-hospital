import { formatDate } from "@shared/functions/date.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import {
	CompanyBasicDetailFormModel,
	CompanyHISInstallationDetailFormModel,
	CompanySiteDetailFormModel
} from "@shared/models/forms/company.form";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { ContactPersonPayload } from "@shared/models/payload/contact-person.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";

export class CompanyPayload extends ConcurrencyPayload {
	orgIdUlid: string | null;
	logo: string | null;
	id: string;
	title: string;
	title_th: string;
	taxId: string | null;
	organizationType: number;
	organizationCategory: number;
	startDate: string | null;
	website: string | null;
	email: string;
	socialMediaId: string | null;
	note: string | null;
	contactPersons: IDeletableEntity<ContactPersonPayload, string>;
	addresses: IDeletableEntity<AddressPayload, string>;
	installationDetail: CompanyHISInstallationInfoPayload;
	siteDetail: CompanySiteInfoPayload;

	static mapFromFormModel(formData: CompanyBasicDetailFormModel): CompanyPayload {
		const payload = new CompanyPayload();
		payload.orgIdUlid = formData.idUlid;
		payload.logo = formData.logoDocIdUlid;
		payload.id = formData.id;
		payload.title = formData.englishName;
		payload.title_th = formData.thaiName;
		payload.taxId = formData.taxId;
		payload.organizationType = formData.companyType as number;
		payload.organizationCategory = formData.companyCategory as number;
		payload.startDate = formData.companyStartDate ? formatDate(formData.companyStartDate as string) : null;
		payload.website = formData.website;
		payload.email = formData.email;
		payload.socialMediaId = formData.socialMediaId;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	static mapFromViewModel(viewData: CompanyViewModel): CompanyPayload {
		const payload = new CompanyPayload();
		payload.orgIdUlid = viewData.idUlid;
		payload.logo = viewData.logoDocIdUlid;
		payload.id = viewData.id;
		payload.title = viewData.title;
		payload.title_th = viewData.thaiTitle;
		payload.taxId = viewData.taxId;
		payload.organizationType = viewData.typeId as number;
		payload.organizationCategory = viewData.categoryId;
		payload.startDate = viewData.startDate;
		payload.website = viewData.website;
		payload.email = viewData.email;
		payload.socialMediaId = viewData.socialMediaId;
		payload.note = viewData.note;
		payload.recordVersion = viewData.recordVersion;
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

	mapHISInstallationDetails(formData: CompanyHISInstallationDetailFormModel) {
		this.installationDetail = CompanyHISInstallationInfoPayload.mapFromFormModel(formData);
	}

	mapSiteDetails(formData: CompanySiteDetailFormModel) {
		this.siteDetail = CompanySiteInfoPayload.mapFromFormModel(formData);
	}
}

export class CompanyHISInstallationInfoPayload extends ConcurrencyPayload {
	id: string;
	title: string | null;
	version: string | null;
	description: string | null;

	static mapFromFormModel(formData: CompanyHISInstallationDetailFormModel): CompanyHISInstallationInfoPayload {
		const payload = new CompanyHISInstallationInfoPayload();
		payload.id = formData.systemId;
		payload.title = formData.systemName;
		payload.version = formData.systemVersion;
		payload.description = formData.description;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class CompanySiteInfoPayload extends ConcurrencyPayload {
	facility: number;
	otherFacilityName: string | null;

	static mapFromFormModel(formData: CompanySiteDetailFormModel): CompanySiteInfoPayload {
		const payload = new CompanySiteInfoPayload();
		payload.facility = formData.facilityType;
		payload.otherFacilityName = formData.otherFacilityName;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
