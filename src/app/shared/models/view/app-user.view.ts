import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getStartOfDay } from "@shared/functions/date.functions";
import {
	IAppUser,
	IAppUserAssociationCheck,
	IAppUserInstitutionPermissions,
	IAppUserPermission,
	IAppUserTimeOutConfig,
	ILoggedInLocation
} from "@shared/models/interfaces/http/IAppUser";
import { ISubOperationalArea } from "@shared/models/interfaces/http/IOperationalArea";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { Person } from "@shared/models/view/person.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IMasterData } from "../interfaces/base/IMasterData";

export class AppUserViewModel extends Person {
	staffId: string;
	staffIdUlid: string;
	institutionChips: IChipSet[];
	userNameType: number;
	userNameTypeLabel: string;
	personDetailIdUlid: string | null;
	changeSecretKeyAfterFirstLogin: boolean;
	teamsIds: TeamViewModel[];
	teamsChips: IChipSet[];
	isActiveUser: boolean;
	onlineStatus: boolean;
	status: boolean;
	employmentStartDate: string;
	employmentEndDate: string;
	username: string;
	password: string;
	isTimeOutCnf: boolean;
	timeOutDuration: number;
	isUpdatingStatus: boolean;
	accessCount: number;
	isSuperAdmin: boolean;
	loginLocation: ILoggedInLocation;
	permission: IAppUserPermission;
	operationAreas: Array<string>;
	userTeam: string;
	preferredLanguageCode: string;
	isDoctor: boolean;
	recordVersion?: number;
  medType: IMasterData;
	isPermissionSet: boolean = false;

	static mapFromHttpModel(httpData: IAppUser): AppUserViewModel {
		let viewData = new AppUserViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.username = httpData.userName;
		if (httpData.userNameType) {
			viewData.userNameType = httpData.userNameType.idInt;
			viewData.userNameTypeLabel = httpData.userNameType.label;
		}
		viewData.isTimeOutCnf = httpData.isTimeOutCnf;
		viewData.timeOutDuration = httpData.timeOutDuration;
		viewData.onlineStatus = httpData.isOnline;
		viewData.changeSecretKeyAfterFirstLogin = httpData.changeSecretKeyAfterFirstLogin;
		if (httpData.staff) {
			viewData.personDetailIdUlid = httpData.staff.personDetail?.idUlid as string;
			viewData.staffId = httpData.staff.oldStaffId as string;
			viewData.isDoctor = httpData.staff.medicalPartyType?.label === StaffTypeEnum.DOCTOR;
			viewData.avatarSrc = httpData.staff.profilePicPath as string;
			if (httpData.staff.personDetail) {
				const personInfo = Person.mapFromPersonDetail(httpData.staff.personDetail);
				viewData = { ...personInfo, ...viewData };
				const { profilePicPath } = httpData.staff.personDetail;
				viewData.avatarSrc = httpData.staff.profilePicPath as string;
				if (!viewData.avatarSrc) {
					viewData.avatarSrc = profilePicPath;
				}
			}
			viewData.staffIdUlid = httpData.staff.idUlid as string;
			viewData.institutionChips = Array.isArray(httpData.teams)
				? httpData.teams.reduce((result, next) => {
						const existingOrg = result.some(team => team.id === next.msoIdUlid);
						if (!existingOrg) {
							result.push({ id: next.msoIdUlid, value: next.msoTitle });
						}
						return result;
				  }, [] as IChipSet[])
				: [];
		}
		viewData.teamsIds = [];
		viewData.teamsChips = [];
		if (Array.isArray(httpData.teams)) {
			httpData.teams.forEach(team => {
				viewData.teamsIds.push(TeamViewModel.mapFromHttpModel(team));
				viewData.teamsChips.push({ id: team.idUlid, value: team.title });
				if (!viewData.userTeam) {
					viewData.userTeam = team.title;
				}
			});
		}
		viewData.isActiveUser = httpData.isActive;
		viewData.status = httpData.status;
		viewData.employmentStartDate = httpData.activeStartDT;
		viewData.employmentEndDate = httpData.activeEndDT && getStartOfDay(httpData.activeEndDT);
		viewData.loginLocation = httpData.loginLocation ?? {};
		viewData.isSuperAdmin = httpData.isSuperAdmin;
		if (viewData.isSuperAdmin) {
			viewData.avatarSrc = "/assets/images/dummy-super-admin.png";
		}
		viewData.permission = {};
		if (Array.isArray(httpData.permissions)) {
			httpData.permissions.forEach(permission => {
				viewData.permission[permission.title] = permission.tiles;
			});
		}
		/*viewData.permission["OPD"] = [
			{ idUlid: "test", oaIdUlid: "test", title: "Patient", isReadAccess: true, isWriteAccess: true },
		] as ISubOperationalArea[];*/
		// viewData.permission["OPD Nurse"] = [
		// 	{ idUlid: "test", oaIdUlid: "test", title: "Patient List", isReadAccess: true, isWriteAccess: true }
		// ] as ISubOperationalArea[];
		// viewData.permission["OPD Doctor"] = [
		// 	{ idUlid: "test", oaIdUlid: "test", title: "Patient List", isReadAccess: true, isWriteAccess: true }
		// ] as ISubOperationalArea[];
		viewData.operationAreas = Object.keys(viewData.permission);
		viewData.preferredLanguageCode = httpData.preferredLanguageCode;
		viewData.recordVersion = httpData.recordVersion;
		viewData.medType = httpData.medType;
		return viewData;
	}
}

export class AppUserAutoTimeoutConfigViewModel {
	organizationIdUlid: string;
	isTimeOutCnf: boolean;
	timeOutDuration: number;
	updatedAt: string;
	id: number;
	updatedBy: IRecordedBy;
	recordVersion: number;

	static mapFromHttpData(httpData: IAppUserTimeOutConfig) {
		const viewData = new AppUserAutoTimeoutConfigViewModel();
		viewData.organizationIdUlid = httpData.organizationIdUlid;
		viewData.id = httpData.idInt;
		viewData.isTimeOutCnf = httpData.isTimeOutCnf;
		viewData.timeOutDuration = httpData.timeOutDuration;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}


export class AppUserInstitutionPermissionsViewModel {
	idUlid: string;
	userName: string;
	loginLocation: ILoggedInLocation;
	userNameType: IMasterData;
	permission: IAppUserPermission;
	operationAreas: Array<string>;

	static mapFromHttpData(httpData: IAppUserInstitutionPermissions): AppUserInstitutionPermissionsViewModel {
		const viewData = new AppUserInstitutionPermissionsViewModel();

		viewData.idUlid = httpData.idUlid;
		viewData.userName = httpData.userName;
		viewData.loginLocation = httpData.loginLocation;
		viewData.userNameType = httpData.userNameType;

		viewData.permission = {};
		if (Array.isArray(httpData.permissions)) {
			httpData.permissions.forEach(permission => {
				viewData.permission[permission.title] = permission.tiles;
			});
		}

		viewData.operationAreas = Object.keys(viewData.permission);

		return viewData;
	}
}

export class AppUserAssociationCheckViewModel {
	scheduleMasterAssociation: boolean;
	canInactivate: boolean;

	static mapFromHttpModel(httpData: IAppUserAssociationCheck): AppUserAssociationCheckViewModel {
		const viewData = new AppUserAssociationCheckViewModel();

		viewData.scheduleMasterAssociation = httpData?.ScheduleMasterAssociation ?? false;

		viewData.canInactivate = [viewData.scheduleMasterAssociation].every(row => row === false);

		return viewData;
	}
}
