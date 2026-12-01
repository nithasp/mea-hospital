import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { ICertificate } from "@shared/models/interfaces/http/ICertificate";
import { ICompany } from "@shared/models/interfaces/http/ICompany";
import { IContactPerson, IRelativeContactPerson } from "@shared/models/interfaces/http/IContactPerson";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IIdentificationInfo } from "@shared/models/interfaces/http/IIdentification";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { IQualification } from "@shared/models/interfaces/http/IQualification";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

import { ILoggedInLocation } from "./IAppUser";

export interface IDoctorInfo {
	idUlid: string;
	firstName: string;
	firstName_th: string;
	middleName_th: string;
	middleName: string;
	lastName_th: string;
	lastName: string;
	employmentNo: string;
	roleOrPosition: string;
	personTitle: IMasterData;
	fullName?: string;
	fullNameWithInitial?: string;
	fullNameWithInitialTH?: string;
}

export interface IStaffBasicInfo extends IConcurrencyRequest {
	id: number;
	idUlid: string;
	profilePicDocIdUlid: string;
	profilePicPath: string;
	organizationIdUlid: string;
	personDetailIdUlid: string;
	employmentNo: string;
	professionalNumber: string;
	staffId: string;
	employmentStartDate: string;
	employmentEndDate: string;
	organizationStaffType: IMasterData;
	medicalPartyType: IMasterData;
	nonMedicalPartyType: IMasterData;
	staffPersonDetail: IPersonDetail;
	contactDetails: IContactPerson;
	emergencyContactDetails: Array<IRelativeContactPerson>;
	addresses: Array<IAddress>;
	status: boolean;
	staffPostions: IStaffAssign[];
	note: string;
}

export interface IStaff extends IConcurrencyRequest {
	id: number;
	idUlid: string;
	oldStaffId: string;
	firstName: string;
	lastName: string;
	middleName: string;
	profilePicDocIdUlid: string;
	profilePicPath: string;
	organizationIdUlid: string;
	personDetailIdUlid: string;
	employmentNo: string;
	employmentStartDate: string;
	employmentEndDate: string;
	activeStartDT: string;
	activeEndDT: string;
	organizationStaffType: IMasterData;
	medicalPartyType: IMasterData;
	nonMedicalPartyType: IMasterData;
	personTitle: IMasterData;
	organization: ICompany;
	registrations: Array<IStaffRegistrationInfo>;
	qualifications: Array<IQualification>;
	managementCategories: Array<IMasterData>;
	recordVersion: number;
	updatedAt: string;
	professionalNumber: string;
	positions: Array<IStaffAssignType>;
	email: string;
	mobileNumber: string;
	mobileNumberPrefix: string;
	phoneNumber: string;
	phoneNumberPrefix: string;
	fax: string;
	socialMediaId: string;
	personDetail: IPersonDetail;
	isActive: boolean;
	status: boolean;
	roleOrPosition: string;
	initial: string;
	activeStatus: boolean;
	departments: any[];
	staffPostions?: IStaffAssign[];
	fullNameWithInitial?: string;
	fullNameWithInitialTH?: string;
	relationLoadedAppUser: { loginLocation: ILoggedInLocation | null } | null;
}

export interface IStaffIdentificationInfo extends IConcurrencyRequest {
	idUlid: string;
	identifications: Array<IIdentificationInfo>;
	registrations: Array<IStaffRegistrationInfo>;
}

export interface IStaffRegistrationInfo extends IConcurrencyRequest {
	idUlid: string;
	number: string;
	title: string;
	documents: Array<IAttachment>;
	updatedBy: IRecordedBy;
}

export interface IStaffQualificationInfo extends IConcurrencyRequest {
	idUlid: string;
	certificates: Array<ICertificate>;
	qualifications: Array<IQualification>;
	updatedBy: IRecordedBy;
}

export interface IStaffAssign extends IConcurrencyRequest {
	idUlid: string;
	orgStaffIdUlid: string;
	msoIdUlid: string;
	msoType: IMasterData;
	msoTitle: string;
	staffWorkType: IMasterData;
	workStartDate: string;
	note: string;
	departments: Array<IDepartment>;
	affiliations: Array<IStaffAssignType>;
	positions: Array<IStaffAssignType>;
	specializations: Array<IStaffAssignType>;
	levels: Array<IStaffAssignType>;
	updatedBy: IRecordedBy;
	MsoDeptIdUlid: string;
	PreferredLocationStatus: boolean;
	PreferredLocation: {};
	queueSlot?: number | null;
	stationQueueIdUlid?: string | null;
}

export interface IStaffAssignType extends IConcurrencyRequest {
	idUlid: string;
	staffAttributeValue: string;
	staffAttributeTypeLabel: string;
}

export interface IStaffAssignCustomItem {
	companyItems: string | null;
}
