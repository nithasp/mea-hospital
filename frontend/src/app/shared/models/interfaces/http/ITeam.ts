import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAppUser } from "@shared/models/interfaces/http/IAppUser";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IRole } from "@shared/models/interfaces/http/IRole";

export interface ITeam extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	note: string;
	description: string;
	msoIdUlid: string;
	msoType: IMasterData;
	msoTitle: string;
	msoProfilePicPath: string;
	attachedRoles: IRole[];
	attachedUsers: IAppUser[];
	roleCount?: number;
	recordVersion: number;
	updatedBy?: IRecordedBy;
}

export interface ITeamUsersCount {
	teamIdUlid: string;
	userAssociationCount: number;
}

export interface ITeamRoles {
	teamIdUlid: string;
	roles: IRole[];
}
