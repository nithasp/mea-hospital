import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { ICompany, ICompanyHISInstallationInfo, ICompanySiteInfo } from "@shared/models/interfaces/http/ICompany";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";

export class CompanyHISInstallationDetailViewModel implements IConcurrencyRequest {
	id: number;
	systemId: string;
	systemName: string;
	systemVersion: string;
	description: string;
	organizationIdUlid: string;
	recordVersion: number | undefined;
	updatedAt?: string;
	updatedBy?: IRecordedBy;

	static mapFromHttpModel(httpData: ICompanyHISInstallationInfo): CompanyHISInstallationDetailViewModel {
		const viewData = new CompanyHISInstallationDetailViewModel();
		viewData.id = httpData.idInt;
		viewData.systemId = httpData.id;
		viewData.systemName = httpData.title;
		viewData.systemVersion = httpData.version;
		viewData.description = httpData.description;
		viewData.organizationIdUlid = httpData.organizationIdUlid;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class CompanySiteDetailViewModel implements IConcurrencyRequest {
	id: number;
	facilityId: number;
	facilityValue: string;
	otherFacilityName: string;
	recordVersion: number | undefined;
	updatedAt?: string;
	updatedBy?: IRecordedBy;

	static mapFromHttpModel(httpData: ICompanySiteInfo): CompanySiteDetailViewModel {
		const viewData = new CompanySiteDetailViewModel();
		viewData.id = httpData.id;
		if (httpData.facility) {
			viewData.facilityId = httpData.facility.idInt;
			viewData.facilityValue = httpData.facility.label;
		}
		viewData.otherFacilityName = httpData.otherLabel;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class CompanyViewModel extends ConcurrencyRequest {
	idUlid: string;
	logoDocIdUlid: string;
	logoPath: string;
	id: string;
	title: string;
	thaiTitle: string;
	taxId: string;
	typeId: number;
	typeValue: string;
	categoryId: number;
	categoryValue: string;
	startDate: string;
	website: string;
	email: string;
	socialMediaId: string;
	note: string;
	contactPersons: ContactPersonViewModel[];
	addresses: AddressViewModel[];
	siteDetails: CompanySiteDetailViewModel;
	hisInstallationDetail: CompanyHISInstallationDetailViewModel;

	static mapFromHttpModel(httpData: ICompany): CompanyViewModel {
		const viewData = new CompanyViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.logoDocIdUlid = httpData.logoDocIdUlid;
		viewData.logoPath = httpData.logoPath;
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.thaiTitle = httpData.title_th;
		viewData.taxId = httpData.taxId;
		if (httpData.organizationType) {
			viewData.typeId = httpData.organizationType.idInt;
			viewData.typeValue = httpData.organizationType.label;
		}
		if (httpData.organizationCategory) {
			viewData.categoryId = httpData.organizationCategory.idInt;
			viewData.categoryValue = httpData.organizationCategory.label;
		}
		viewData.startDate = httpData.startDate;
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
		viewData.hisInstallationDetail = httpData.installationDetail
			? CompanyHISInstallationDetailViewModel.mapFromHttpModel(httpData.installationDetail)
			: new CompanyHISInstallationDetailViewModel();
		viewData.siteDetails = httpData.siteDetail
			? CompanySiteDetailViewModel.mapFromHttpModel(httpData.siteDetail)
			: new CompanySiteDetailViewModel();
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
