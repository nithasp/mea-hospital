import { IAppUser } from "./IAppUser";
import { IInstitution } from "./ICompany";
import { IDepartment } from "./IDepartment";
import { IRecordedBy } from "./IRecordedBy";
import { IRole } from "./IRole";

export interface IAnnouncement {
	idUlid: string;
	title: string;
	description: string;
	startDate: string;
	endDate: string;
	organizationIdUlid: string;
	isPopUpAnnouncement: boolean;
	isScheduled: boolean;
	announcementArea: IAnnouncementArea[];
	announcementUsers: IAnnouncementUser[];
	sendToAllInstitutions: boolean;
	sendToAllDepartments: boolean;
	sendToAllRoles: boolean;
	recordedAt: string;
	recordedBy: IRecordedBy;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IAnnouncementArea {
	idInt: number;
	announcementIdUlid: string;
	announcement: any;
	instituteIdUlid: string;
	institute: IInstitution;
	departmentIdUlid: any;
	department: IDepartment;
	roleIdUlid: any;
	role: IRole;
	recordVersion: number;
}

export interface IAnnouncementUser {
	idInt: number;
	announcementIdUlid: string;
	isAcknowledge: boolean;
	announcement: IAnnouncement;
	userIdUlid: string;
	user: IAppUser;
	recordVersion: number;
}

export interface IAnnouncementDepartment {
	institutionIdUlid: string;
	departmentIdUlid: string;
	parentMsoIdUlid?: string;
	idUlid?: string;
}

export interface IAnnouncementRole {
	roleIdUlid: string;
	idUlid?: string;
}
