import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { IContactPerson } from "@shared/models/interfaces/http/IContactPerson";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface ICompanyHISInstallationInfo extends IConcurrencyRequest {
	idInt: number;
	id: string;
	organizationIdUlid: string;
	title: string;
	version: string;
	description: string;
	updatedBy?: IRecordedBy;
}

export interface ICompanySiteInfo extends IConcurrencyRequest {
	id: number;
	organizationIdUlid: string;
	facility: IMasterData;
	otherLabel: string;
	updatedBy?: IRecordedBy;
}

export interface ICompany extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	logoDocIdUlid: string;
	logoPath: string;
	title: string;
	title_th: string;
	note: string;
	taxId: string;
	organizationCategory: IMasterData;
	organizationType: IMasterData;
	startDate: string;
	website: string;
	socialMediaId: string;
	email: string;
	phone: string;
	contactPersons: IContactPerson[];
	addresses: IAddress[];
	siteDetail: ICompanySiteInfo;
	installationDetail: ICompanyHISInstallationInfo;
	updatedBy?: IRecordedBy;
}

export interface IInstitution extends IHospital {}
