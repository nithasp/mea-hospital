import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IOperationalArea, ISubOperationalArea } from "@shared/models/interfaces/http/IOperationalArea";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IStaff } from "@shared/models/interfaces/http/IStaff";
import { ITeam } from "@shared/models/interfaces/http/ITeam";

export interface IAppUser extends IConcurrencyRequest {
	activeEndDT: string;
	activeStartDT: string;
	changeSecretKeyAfterFirstLogin: boolean;
	idUlid: string;
	isActive: boolean;
	isOnline: boolean;
	isSuperAdmin: boolean;
	isTimeOutCnf: boolean;
	timeOutDuration: number;
	onlineStatus: boolean;
	permissions: IOperationalArea[];
	staff: IStaff;
	teams: ITeam[];
	userName: string;
	loginLocation: ILoggedInLocation;
	medType: IMasterData;
	userNameType: IMasterData;
	staffFullName: string;
	personDetailIdUlid: string;
	status: boolean;
	preferredLanguageCode: string;
	preferredLocationStatus: boolean;
	preferredLoginLocation: IPreferredLoginLocation;
}

export interface IAppUserTimeOutConfig {
	organizationIdUlid: string;
	isTimeOutCnf: boolean;
	timeOutDuration: number;
	idInt: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
	recordVersion: number;
}

export interface ILoggedInLocation {
	idUlid: string;
	msoInstitutionIdUlid: string;
	msoDeptIdUlid: string;
	msoNurseStationIdUlid: string;
	recordVersion: number;
	msoType: IMasterData;
}

export interface IAppUserAccessCount {
	userIdUlid: string;
	accessCount: number;
}

export interface IAppUserPermission {
	[key: string]: ISubOperationalArea[];
}

export interface IAppUserMinified {
	idUlid: string;
	userName: string;
	userNameType: number;
	changeSecretKeyAfterFirstLogin: boolean;
	isActive: boolean;
	isSuperAdmin: boolean;
	activeStartDT: string;
	activeEndDT: string;
	preferredLanguageCode: string;
	personDetail: Partial<IPersonDetail>;
}

export interface IAppUserInstitutionPermissions extends IConcurrencyRequest {
	idUlid: string;
	userName: string;
	loginLocation: ILoggedInLocation;
	userNameType: IMasterData;
	permissions: IOperationalArea[];
}

export interface IAppUserAssociationCheck {
	ScheduleMasterAssociation: boolean;
}

export interface IPreferredLoginLocation {
	idUlid: string;
	msoInstitutionIdUlid: string;
	msoDeptIdUlid: string;
	msoNurseStationIdUlid: string;
	msoType: IMasterData;
	queueSlot?: number | null;
	stationQueueIdUlid?: string | null;
}
